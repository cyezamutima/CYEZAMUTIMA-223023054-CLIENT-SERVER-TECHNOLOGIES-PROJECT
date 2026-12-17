import type { Document } from 'mongodb';
import { collections, toRow, toRows } from '../db';
import type { PlantingRow, PlantingStatus } from '../types/domain';
import { idMatch, ownerMatch } from '../utils/scope';
import { addDays, todayISO } from '../utils/dates';

const ACTIVE_STATUSES: PlantingStatus[] = ['planned', 'planted', 'growing'];

/** Emulate the old farm/crop SQL joins, plus an owner label for admin lists. */
const withRelations: Document[] = [
  { $lookup: { from: 'farms', localField: 'farm_id', foreignField: '_id', as: '_farm' } },
  { $lookup: { from: 'crops', localField: 'crop_id', foreignField: '_id', as: '_crop' } },
  { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: '_owner' } },
  {
    $addFields: {
      farm_name: { $arrayElemAt: ['$_farm.name', 0] },
      crop_name: { $arrayElemAt: ['$_crop.name', 0] },
      crop_variety: { $arrayElemAt: ['$_crop.variety', 0] },
      crop_category: { $arrayElemAt: ['$_crop.category', 0] },
      days_to_maturity: { $arrayElemAt: ['$_crop.days_to_maturity', 0] },
      owner_name: { $arrayElemAt: ['$_owner.name', 0] },
    },
  },
  { $project: { _farm: 0, _crop: 0, _owner: 0 } },
];

export interface PlantingInput {
  farmId: string;
  cropId: string;
  label?: string | null;
  areaHectares?: number | null;
  plantingDate: string;
  expectedHarvestDate?: string | null;
  quantity?: number | null;
  status?: PlantingStatus;
  notes?: string | null;
}

export interface PlantingFilters {
  status?: PlantingStatus;
  farmId?: string;
  cropId?: string;
  upcoming?: boolean;
}

const toPlantingDocument = (
  userId: string,
  input: PlantingInput,
  expectedHarvestDate: string,
  timestamp: string,
): Document => ({
  user_id: userId,
  farm_id: input.farmId,
  crop_id: input.cropId,
  label: input.label ?? null,
  area_hectares: input.areaHectares ?? null,
  planting_date: input.plantingDate,
  expected_harvest_date: expectedHarvestDate,
  quantity: input.quantity ?? null,
  status: input.status ?? 'planned',
  notes: input.notes ?? null,
  updated_at: timestamp,
});

const buildQuery = (ownerId: string | undefined, filters: PlantingFilters): Document => {
  const query: Document = { ...ownerMatch(ownerId) };
  if (filters.status) query.status = filters.status;
  if (filters.farmId) query.farm_id = filters.farmId;
  if (filters.cropId) query.crop_id = filters.cropId;
  if (filters.upcoming) {
    query.$and = [
      { status: { $in: ACTIVE_STATUSES } },
      { expected_harvest_date: { $gte: todayISO(), $lte: addDays(todayISO(), 30) } },
    ];
  }
  return query;
};

export const plantingRepository = {
  async listByUser(ownerId: string | undefined, filters: PlantingFilters = {}): Promise<PlantingRow[]> {
    const rows = await collections.plantings
      .aggregate([{ $match: buildQuery(ownerId, filters) }, ...withRelations, { $sort: { planting_date: -1 } }])
      .toArray();
    return toRows<PlantingRow>(rows);
  },

  async findByIdForUser(id: string, ownerId?: string): Promise<PlantingRow | null> {
    const rows = await collections.plantings
      .aggregate([{ $match: idMatch(id, ownerId) }, ...withRelations])
      .toArray();
    return toRow<PlantingRow>(rows[0] ?? null);
  },

  async create(userId: string, input: PlantingInput, expectedHarvestDate: string): Promise<PlantingRow> {
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    await collections.plantings.insertOne({
      _id: id,
      ...toPlantingDocument(userId, input, expectedHarvestDate, timestamp),
      created_at: timestamp,
    });
    return (await this.findByIdForUser(id)) as PlantingRow;
  },

  async update(
    id: string,
    ownerId: string | undefined,
    input: PlantingInput,
    expectedHarvestDate: string,
  ): Promise<PlantingRow> {
    const existing = await this.findByIdForUser(id, ownerId);
    if (!existing) return null as unknown as PlantingRow;
    await collections.plantings.updateOne(
      idMatch(id, ownerId),
      {
        $set: toPlantingDocument(
          existing.user_id,
          input,
          expectedHarvestDate,
          new Date().toISOString(),
        ),
      },
    );
    return (await this.findByIdForUser(id, ownerId)) as PlantingRow;
  },

  async remove(id: string, ownerId?: string): Promise<boolean> {
    const result = await collections.plantings.deleteOne(idMatch(id, ownerId));
    return result.deletedCount > 0;
  },

  async countActiveByUser(ownerId?: string): Promise<number> {
    return collections.plantings.countDocuments({
      ...ownerMatch(ownerId),
      status: { $in: ACTIVE_STATUSES },
    });
  },

  async countUpcomingHarvests(ownerId: string | undefined, days = 30): Promise<number> {
    return collections.plantings.countDocuments({
      ...ownerMatch(ownerId),
      status: { $in: ACTIVE_STATUSES },
      expected_harvest_date: { $gte: todayISO(), $lte: addDays(todayISO(), days) },
    });
  },

  async upcomingByUser(ownerId: string | undefined, limit = 5): Promise<PlantingRow[]> {
    const rows = await collections.plantings
      .aggregate([
        {
          $match: {
            ...ownerMatch(ownerId),
            status: { $in: ACTIVE_STATUSES },
            expected_harvest_date: { $gte: todayISO() },
          },
        },
        ...withRelations,
        { $sort: { expected_harvest_date: 1 } },
        { $limit: limit },
      ])
      .toArray();
    return toRows<PlantingRow>(rows);
  },

  async cropMix(ownerId?: string): Promise<Array<{ name: string; value: number }>> {
    const rows = await collections.plantings
      .aggregate([
        { $match: { ...ownerMatch(ownerId), status: { $in: ACTIVE_STATUSES } } },
        { $lookup: { from: 'crops', localField: 'crop_id', foreignField: '_id', as: '_crop' } },
        { $addFields: { cropName: { $arrayElemAt: ['$_crop.name', 0] } } },
        { $group: { _id: '$cropName', value: { $sum: 1 } } },
        { $project: { _id: 0, name: '$_id', value: 1 } },
        { $sort: { value: -1, name: 1 } },
        { $limit: 6 },
      ])
      .toArray();
    return rows.map((row) => ({ name: String(row.name), value: Number(row.value) }));
  },

  async listByDateRange(ownerId: string | undefined, start: string, end: string): Promise<PlantingRow[]> {
    const rows = await collections.plantings
      .aggregate([
        { $match: { ...ownerMatch(ownerId), planting_date: { $gte: start, $lte: end } } },
        ...withRelations,
        { $sort: { planting_date: 1 } },
      ])
      .toArray();
    return toRows<PlantingRow>(rows);
  },

  async listExpectedHarvestsInRange(
    ownerId: string | undefined,
    start: string,
    end: string,
  ): Promise<PlantingRow[]> {
    const rows = await collections.plantings
      .aggregate([
        {
          $match: {
            ...ownerMatch(ownerId),
            status: { $in: ACTIVE_STATUSES },
            expected_harvest_date: { $gte: start, $lte: end },
          },
        },
        ...withRelations,
        { $sort: { expected_harvest_date: 1 } },
      ])
      .toArray();
    return toRows<PlantingRow>(rows);
  },
};
