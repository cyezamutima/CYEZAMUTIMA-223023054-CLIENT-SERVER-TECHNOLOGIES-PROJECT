import { cropRepository } from '../repositories/crop.repository';
import { farmRepository } from '../repositories/farm.repository';
import {
  plantingRepository,
  type PlantingFilters,
  type PlantingInput,
} from '../repositories/planting.repository';
import { ApiError } from '../utils/ApiError';
import { addDays } from '../utils/dates';
import { toPlantingView } from '../utils/mappers';
import { scopeFor } from '../utils/scope';
import type { CropRow, PlantingStatus, PlantingView, PublicUser } from '../types/domain';

const requireFarm = async (farmId: string, user: PublicUser) => {
  const farm = await farmRepository.findByIdForUser(farmId, scopeFor(user));
  if (!farm) throw ApiError.notFound('Farm not found.');
  return farm;
};

const requireCrop = async (cropId: string): Promise<CropRow> => {
  const crop = await cropRepository.findById(cropId);
  if (!crop) throw ApiError.notFound('Crop not found.');
  return crop;
};

export const plantingService = {
  async list(user: PublicUser, filters: PlantingFilters): Promise<PlantingView[]> {
    return (await plantingRepository.listByUser(scopeFor(user), filters)).map(toPlantingView);
  },

  async get(id: string, user: PublicUser): Promise<PlantingView> {
    const planting = await plantingRepository.findByIdForUser(id, scopeFor(user));
    if (!planting) throw ApiError.notFound('Planting not found.');
    return toPlantingView(planting);
  },

  async create(user: PublicUser, input: PlantingInput): Promise<PlantingView> {
    await requireFarm(input.farmId, user);
    const crop = await requireCrop(input.cropId);
    const expectedHarvestDate =
      input.expectedHarvestDate ?? addDays(input.plantingDate, crop.days_to_maturity);

    return toPlantingView(await plantingRepository.create(user.id, input, expectedHarvestDate));
  },

  async update(id: string, user: PublicUser, input: Partial<PlantingInput>): Promise<PlantingView> {
    const scope = scopeFor(user);
    const existing = await plantingRepository.findByIdForUser(id, scope);
    if (!existing) throw ApiError.notFound('Planting not found.');

    const farmId = input.farmId ?? existing.farm_id;
    const cropId = input.cropId ?? existing.crop_id;
    await requireFarm(farmId, user);
    const crop = await requireCrop(cropId);

    const plantingDate = input.plantingDate ?? existing.planting_date;
    const datesChanged = Boolean(input.plantingDate || input.cropId);
    const expectedHarvestDate =
      input.expectedHarvestDate ??
      (datesChanged ? addDays(plantingDate, crop.days_to_maturity) : existing.expected_harvest_date);

    const merged: PlantingInput = {
      farmId,
      cropId,
      label: input.label !== undefined ? input.label : existing.label,
      areaHectares:
        input.areaHectares !== undefined ? input.areaHectares : existing.area_hectares,
      plantingDate,
      expectedHarvestDate,
      quantity: input.quantity !== undefined ? input.quantity : existing.quantity,
      status: (input.status ?? existing.status) as PlantingStatus,
      notes: input.notes !== undefined ? input.notes : existing.notes,
    };

    return toPlantingView(
      await plantingRepository.update(id, scope, merged, expectedHarvestDate),
    );
  },

  async remove(id: string, user: PublicUser): Promise<void> {
    const removed = await plantingRepository.remove(id, scopeFor(user));
    if (!removed) throw ApiError.notFound('Planting not found.');
  },
};
