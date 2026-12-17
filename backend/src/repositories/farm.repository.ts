import type { Document } from 'mongodb';
import { collections, toRow, toRows } from '../db';
import type { FarmRow } from '../types/domain';
import { idMatch, ownerMatch } from '../utils/scope';

const ACTIVE_STATUSES = ['planned', 'planted', 'growing'];

/** Emulate the old joined active_plantings column with a lookup + filter. */
const withActivePlantings: Document[] = [
  { $lookup: { from: 'plantings', localField: '_id', foreignField: 'farm_id', as: '_plantings' } },
  {
    $addFields: {
      active_plantings: {
        $size: {
          $filter: {
            input: '$_plantings',
            as: 'planting',
            cond: { $in: ['$$planting.status', ACTIVE_STATUSES] },
          },
        },
      },
    },
  },
  { $project: { _plantings: 0 } },
];

/** Owner label is only useful in the system-wide (admin) view, but harmless otherwise. */
const withOwner: Document[] = [
  { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: '_owner' } },
  { $addFields: { owner_name: { $arrayElemAt: ['$_owner.name', 0] } } },
  { $project: { _owner: 0 } },
];

export type FarmWithCount = FarmRow & { active_plantings: number; owner_name?: string };

export interface FarmInput {
  name: string;
  location?: string | null;
  sizeHectares?: number | null;
  soilType?: string | null;
  climateZone?: string | null;
  notes?: string | null;
}

const toFarmDocument = (input: FarmInput, timestamp: string): Document => ({
  name: input.name,
  location: input.location ?? null,
  size_hectares: input.sizeHectares ?? null,
  soil_type: input.soilType ?? null,
  climate_zone: input.climateZone ?? null,
  notes: input.notes ?? null,
  updated_at: timestamp,
});

export const farmRepository = {
  /** `ownerId === undefined` means all farms (admin). */
  async listByUser(ownerId?: string): Promise<FarmWithCount[]> {
    const rows = await collections.farms
      .aggregate([
        { $match: ownerMatch(ownerId) },
        ...withActivePlantings,
        ...withOwner,
        { $sort: { created_at: 1 } },
      ])
      .toArray();
    return toRows<FarmWithCount>(rows);
  },

  async findByIdForUser(id: string, ownerId?: string): Promise<FarmWithCount | null> {
    const rows = await collections.farms
      .aggregate([{ $match: idMatch(id, ownerId) }, ...withActivePlantings, ...withOwner])
      .toArray();
    return toRow<FarmWithCount>(rows[0] ?? null);
  },

  async create(userId: string, input: FarmInput): Promise<FarmWithCount> {
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    await collections.farms.insertOne({
      _id: id,
      user_id: userId,
      ...toFarmDocument(input, timestamp),
      created_at: timestamp,
    });
    return (await this.findByIdForUser(id)) as FarmWithCount;
  },

  async update(id: string, ownerId: string | undefined, input: FarmInput): Promise<FarmWithCount> {
    await collections.farms.updateOne(
      idMatch(id, ownerId),
      { $set: toFarmDocument(input, new Date().toISOString()) },
    );
    return (await this.findByIdForUser(id, ownerId)) as FarmWithCount;
  },

  async remove(id: string, ownerId?: string): Promise<boolean> {
    const result = await collections.farms.deleteOne(idMatch(id, ownerId));
    return result.deletedCount > 0;
  },

  async countPlantings(farmId: string): Promise<number> {
    return collections.plantings.countDocuments({ farm_id: farmId });
  },
};
