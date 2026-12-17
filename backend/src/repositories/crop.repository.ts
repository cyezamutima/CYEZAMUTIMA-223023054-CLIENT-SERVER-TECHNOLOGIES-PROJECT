import type { Document } from 'mongodb';
import { collections, toRow, toRows } from '../db';
import type { CropRow } from '../types/domain';

export interface CropInput {
  name: string;
  variety?: string | null;
  category: string;
  season?: string | null;
  daysToMaturity: number;
  plantingMethod?: string | null;
  spacing?: string | null;
  sunRequirement?: string | null;
  waterRequirement?: string | null;
  description?: string | null;
  imageUrl?: string | null;
}

export interface CropFilters {
  search?: string;
  category?: string;
  season?: string;
}

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const exact = (value: string): Document => ({ $regex: `^${escapeRegex(value)}$`, $options: 'i' });

const toCropDocument = (input: CropInput, timestamp: string): Document => ({
  name: input.name,
  variety: input.variety ?? null,
  category: input.category,
  season: input.season ?? null,
  days_to_maturity: input.daysToMaturity,
  planting_method: input.plantingMethod ?? null,
  spacing: input.spacing ?? null,
  sun_requirement: input.sunRequirement ?? null,
  water_requirement: input.waterRequirement ?? null,
  description: input.description ?? null,
  image_url: input.imageUrl ?? null,
  updated_at: timestamp,
});

export const cropRepository = {
  async list(filters: CropFilters = {}): Promise<CropRow[]> {
    const query: Document = {};

    if (filters.search) {
      const pattern = escapeRegex(filters.search);
      query.$or = [
        { name: { $regex: pattern, $options: 'i' } },
        { variety: { $regex: pattern, $options: 'i' } },
        { description: { $regex: pattern, $options: 'i' } },
      ];
    }
    if (filters.category) query.category = exact(filters.category);
    if (filters.season) query.season = exact(filters.season);

    const rows = await collections.crops.find(query).sort({ name: 1 }).toArray();
    return toRows<CropRow>(rows);
  },

  async findById(id: string): Promise<CropRow | null> {
    return toRow<CropRow>(await collections.crops.findOne({ _id: id }));
  },

  async create(input: CropInput): Promise<CropRow> {
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    await collections.crops.insertOne({
      _id: id,
      ...toCropDocument(input, timestamp),
      created_at: timestamp,
    });
    return (await this.findById(id)) as CropRow;
  },

  async update(id: string, input: CropInput): Promise<CropRow> {
    await collections.crops.updateOne(
      { _id: id },
      { $set: toCropDocument(input, new Date().toISOString()) },
    );
    return (await this.findById(id)) as CropRow;
  },

  async remove(id: string): Promise<boolean> {
    const result = await collections.crops.deleteOne({ _id: id });
    return result.deletedCount > 0;
  },

  async countPlantings(cropId: string): Promise<number> {
    return collections.plantings.countDocuments({ crop_id: cropId });
  },

  async distinctCategories(): Promise<string[]> {
    const values = await collections.crops.distinct('category');
    return values.map((value) => String(value)).sort();
  },
};
