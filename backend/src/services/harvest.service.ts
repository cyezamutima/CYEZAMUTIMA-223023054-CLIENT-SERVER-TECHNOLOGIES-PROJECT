import { plantingRepository } from '../repositories/planting.repository';
import {
  harvestRepository,
  type HarvestFilters,
  type HarvestInput,
} from '../repositories/harvest.repository';
import { ApiError } from '../utils/ApiError';
import { toHarvestView } from '../utils/mappers';
import { scopeFor } from '../utils/scope';
import type { HarvestQuality, HarvestView, PublicUser } from '../types/domain';

const requirePlanting = async (plantingId: string, user: PublicUser) => {
  const planting = await plantingRepository.findByIdForUser(plantingId, scopeFor(user));
  if (!planting) throw ApiError.notFound('Planting not found.');
  return planting;
};

export const harvestService = {
  async list(user: PublicUser, filters: HarvestFilters): Promise<HarvestView[]> {
    return (await harvestRepository.listByUser(scopeFor(user), filters)).map(toHarvestView);
  },

  async get(id: string, user: PublicUser): Promise<HarvestView> {
    const harvest = await harvestRepository.findByIdForUser(id, scopeFor(user));
    if (!harvest) throw ApiError.notFound('Harvest record not found.');
    return toHarvestView(harvest);
  },

  async create(user: PublicUser, input: HarvestInput): Promise<HarvestView> {
    await requirePlanting(input.plantingId, user);
    return toHarvestView(await harvestRepository.create(user.id, input));
  },

  async update(id: string, user: PublicUser, input: Partial<HarvestInput>): Promise<HarvestView> {
    const scope = scopeFor(user);
    const existing = await harvestRepository.findByIdForUser(id, scope);
    if (!existing) throw ApiError.notFound('Harvest record not found.');

    const plantingId = input.plantingId ?? existing.planting_id;
    await requirePlanting(plantingId, user);

    const merged: HarvestInput = {
      plantingId,
      harvestDate: input.harvestDate ?? existing.harvest_date,
      quantity: input.quantity ?? existing.quantity,
      unit: input.unit ?? existing.unit,
      quality: (input.quality ?? existing.quality) as HarvestQuality,
      notes: input.notes !== undefined ? input.notes : existing.notes,
    };

    return toHarvestView(await harvestRepository.update(id, scope, merged));
  },

  async remove(id: string, user: PublicUser): Promise<void> {
    const removed = await harvestRepository.remove(id, scopeFor(user));
    if (!removed) throw ApiError.notFound('Harvest record not found.');
  },
};
