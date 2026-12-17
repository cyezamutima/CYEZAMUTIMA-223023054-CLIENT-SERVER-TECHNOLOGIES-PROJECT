import type { Document } from 'mongodb';
import { collections, toRow, toRows } from '../db';
import type { HarvestQuality, HarvestRow } from '../types/domain';
import { idMatch, ownerMatch } from '../utils/scope';

/** Emulate the old planting/crop/farm SQL joins used for display labels. */
const withRelations: Document[] = [
  { $lookup: { from: 'plantings', localField: 'planting_id', foreignField: '_id', as: '_planting' } },
  {
    $lookup: {
      from: 'crops',
      let: { cropId: { $arrayElemAt: ['$_planting.crop_id', 0] } },
      pipeline: [{ $match: { $expr: { $eq: ['$_id', '$$cropId'] } } }],
      as: '_crop',
    },
  },
  {
    $lookup: {
      from: 'farms',
      let: { farmId: { $arrayElemAt: ['$_planting.farm_id', 0] } },
      pipeline: [{ $match: { $expr: { $eq: ['$_id', '$$farmId'] } } }],
      as: '_farm',
    },
  },
  { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: '_owner' } },
  {
    $addFields: {
      crop_name: { $arrayElemAt: ['$_crop.name', 0] },
      farm_name: { $arrayElemAt: ['$_farm.name', 0] },
      planting_label: {
        $ifNull: [{ $arrayElemAt: ['$_planting.label', 0] }, { $arrayElemAt: ['$_crop.name', 0] }],
      },
      owner_name: { $arrayElemAt: ['$_owner.name', 0] },
    },
  },
  { $project: { _planting: 0, _crop: 0, _farm: 0, _owner: 0 } },
];

export interface HarvestInput {
  plantingId: string;
  harvestDate: string;
  quantity: number;
  unit: string;
  quality: HarvestQuality;
  notes?: string | null;
}

export interface HarvestFilters {
  from?: string;
  to?: string;
  cropId?: string;
  farmId?: string;
}

const buildQuery = (ownerId: string | undefined, filters: HarvestFilters): Document => {
  const query: Document = { ...ownerMatch(ownerId) };
  if (filters.from || filters.to) {
    const harvestDate: Document = {};
    if (filters.from) harvestDate.$gte = filters.from;
    if (filters.to) harvestDate.$lte = filters.to;
    query.harvest_date = harvestDate;
  }
  return query;
};

const buildRelationFilter = (filters: HarvestFilters): Document => {
  const query: Document = {};
  if (filters.cropId) query['_planting.crop_id'] = filters.cropId;
  if (filters.farmId) query['_planting.farm_id'] = filters.farmId;
  return query;
};

export const harvestRepository = {
  async listByUser(ownerId: string | undefined, filters: HarvestFilters = {}): Promise<HarvestRow[]> {
    const pipeline: Document[] = [{ $match: buildQuery(ownerId, filters) }, ...withRelations];
    if (Object.keys(buildRelationFilter(filters)).length) {
      pipeline.push({ $match: buildRelationFilter(filters) });
    }
    pipeline.push({ $sort: { harvest_date: -1, created_at: -1 } });
    const rows = await collections.harvests.aggregate(pipeline).toArray();
    return toRows<HarvestRow>(rows);
  },

  async findByIdForUser(id: string, ownerId?: string): Promise<HarvestRow | null> {
    const rows = await collections.harvests
      .aggregate([{ $match: idMatch(id, ownerId) }, ...withRelations])
      .toArray();
    return toRow<HarvestRow>(rows[0] ?? null);
  },

  async create(userId: string, input: HarvestInput): Promise<HarvestRow> {
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    await collections.harvests.insertOne({
      _id: id,
      user_id: userId,
      planting_id: input.plantingId,
      harvest_date: input.harvestDate,
      quantity: input.quantity,
      unit: input.unit,
      quality: input.quality,
      notes: input.notes ?? null,
      created_at: timestamp,
      updated_at: timestamp,
    });
    return (await this.findByIdForUser(id)) as HarvestRow;
  },

  async update(id: string, ownerId: string | undefined, input: HarvestInput): Promise<HarvestRow> {
    await collections.harvests.updateOne(
      idMatch(id, ownerId),
      {
        $set: {
          planting_id: input.plantingId,
          harvest_date: input.harvestDate,
          quantity: input.quantity,
          unit: input.unit,
          quality: input.quality,
          notes: input.notes ?? null,
          updated_at: new Date().toISOString(),
        },
      },
    );
    return (await this.findByIdForUser(id, ownerId)) as HarvestRow;
  },

  async remove(id: string, ownerId?: string): Promise<boolean> {
    const result = await collections.harvests.deleteOne(idMatch(id, ownerId));
    return result.deletedCount > 0;
  },

  async countByUser(ownerId?: string): Promise<number> {
    return collections.harvests.countDocuments(ownerMatch(ownerId));
  },

  async monthlyTotals(
    ownerId: string | undefined,
    fromMonthKey: string,
  ): Promise<Array<{ month: string; quantity: number; records: number }>> {
    const rows = await collections.harvests
      .aggregate([
        { $match: { ...ownerMatch(ownerId), harvest_date: { $gte: `${fromMonthKey}-01` } } },
        {
          $group: {
            _id: { $substrBytes: ['$harvest_date', 0, 7] },
            quantity: { $sum: '$quantity' },
            records: { $sum: 1 },
          },
        },
        { $project: { _id: 0, month: '$_id', quantity: 1, records: 1 } },
        { $sort: { month: 1 } },
      ])
      .toArray();
    return rows.map((row) => ({
      month: String(row.month),
      quantity: Number(row.quantity),
      records: Number(row.records),
    }));
  },

  async currentMonthTotals(
    ownerId: string | undefined,
    monthKey: string,
  ): Promise<{ quantity: number; records: number }> {
    const rows = await collections.harvests
      .aggregate([
        { $match: { ...ownerMatch(ownerId), harvest_date: { $regex: `^${monthKey}` } } },
        {
          $group: {
            _id: null,
            quantity: { $sum: '$quantity' },
            records: { $sum: 1 },
          },
        },
      ])
      .toArray();
    const row = rows[0];
    return row
      ? { quantity: Number(row.quantity), records: Number(row.records) }
      : { quantity: 0, records: 0 };
  },

  async listInDateRange(ownerId: string | undefined, start: string, end: string): Promise<HarvestRow[]> {
    const rows = await collections.harvests
      .aggregate([
        { $match: { ...ownerMatch(ownerId), harvest_date: { $gte: start, $lte: end } } },
        ...withRelations,
        { $sort: { harvest_date: 1 } },
      ])
      .toArray();
    return toRows<HarvestRow>(rows);
  },
};
