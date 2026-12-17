import { cropRepository, type CropFilters, type CropInput } from '../repositories/crop.repository';
import { ApiError } from '../utils/ApiError';
import { toCropView } from '../utils/mappers';
import type { CropView } from '../types/domain';

export const cropService = {
  async list(
    filters: CropFilters,
  ): Promise<{ items: CropView[]; categories: string[]; seasons: string[]; total: number }> {
    const all = await cropRepository.list();
    const items = (await cropRepository.list(filters)).map(toCropView);
    const categories = Array.from(new Set(all.map((crop) => crop.category))).sort();
    const seasons = Array.from(
      new Set(all.map((crop) => crop.season).filter((season): season is string => Boolean(season))),
    ).sort();
    return { items, categories, seasons, total: items.length };
  },

  async get(id: string): Promise<CropView> {
    const crop = await cropRepository.findById(id);
    if (!crop) throw ApiError.notFound('Crop not found.');
    return toCropView(crop);
  },

  async create(input: CropInput): Promise<CropView> {
    return toCropView(await cropRepository.create(input));
  },

  async update(id: string, input: Partial<CropInput>): Promise<CropView> {
    const existing = await cropRepository.findById(id);
    if (!existing) throw ApiError.notFound('Crop not found.');

    const merged: CropInput = {
      name: input.name ?? existing.name,
      variety: input.variety !== undefined ? input.variety : existing.variety,
      category: input.category ?? existing.category,
      season: input.season !== undefined ? input.season : existing.season,
      daysToMaturity: input.daysToMaturity ?? existing.days_to_maturity,
      plantingMethod:
        input.plantingMethod !== undefined ? input.plantingMethod : existing.planting_method,
      spacing: input.spacing !== undefined ? input.spacing : existing.spacing,
      sunRequirement:
        input.sunRequirement !== undefined ? input.sunRequirement : existing.sun_requirement,
      waterRequirement:
        input.waterRequirement !== undefined ? input.waterRequirement : existing.water_requirement,
      description: input.description !== undefined ? input.description : existing.description,
      imageUrl: input.imageUrl !== undefined ? input.imageUrl : existing.image_url,
    };

    return toCropView(await cropRepository.update(id, merged));
  },

  async remove(id: string): Promise<void> {
    const existing = await cropRepository.findById(id);
    if (!existing) throw ApiError.notFound('Crop not found.');

    const plantingCount = await cropRepository.countPlantings(id);
    if (plantingCount > 0) {
      throw ApiError.conflict(
        `This crop is used by ${plantingCount} planting${plantingCount === 1 ? '' : 's'} and cannot be deleted.`,
      );
    }

    await cropRepository.remove(id);
  },
};
