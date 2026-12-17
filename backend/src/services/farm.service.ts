import { farmRepository, type FarmInput } from '../repositories/farm.repository';
import { ApiError } from '../utils/ApiError';
import { toFarmView } from '../utils/mappers';
import { scopeFor } from '../utils/scope';
import type { FarmView, PublicUser } from '../types/domain';

export const farmService = {
  async list(user: PublicUser): Promise<FarmView[]> {
    return (await farmRepository.listByUser(scopeFor(user))).map(toFarmView);
  },

  async get(id: string, user: PublicUser): Promise<FarmView> {
    const farm = await farmRepository.findByIdForUser(id, scopeFor(user));
    if (!farm) throw ApiError.notFound('Farm not found.');
    return toFarmView(farm);
  },

  async create(user: PublicUser, input: FarmInput): Promise<FarmView> {
    return toFarmView(await farmRepository.create(user.id, input));
  },

  async update(id: string, user: PublicUser, input: Partial<FarmInput>): Promise<FarmView> {
    const scope = scopeFor(user);
    const existing = await farmRepository.findByIdForUser(id, scope);
    if (!existing) throw ApiError.notFound('Farm not found.');

    const merged: FarmInput = {
      name: input.name ?? existing.name,
      location: input.location !== undefined ? input.location : existing.location,
      sizeHectares:
        input.sizeHectares !== undefined ? input.sizeHectares : existing.size_hectares,
      soilType: input.soilType !== undefined ? input.soilType : existing.soil_type,
      climateZone: input.climateZone !== undefined ? input.climateZone : existing.climate_zone,
      notes: input.notes !== undefined ? input.notes : existing.notes,
    };

    return toFarmView(await farmRepository.update(id, scope, merged));
  },

  async remove(id: string, user: PublicUser): Promise<void> {
    const scope = scopeFor(user);
    const existing = await farmRepository.findByIdForUser(id, scope);
    if (!existing) throw ApiError.notFound('Farm not found.');

    const plantingCount = await farmRepository.countPlantings(id);
    if (plantingCount > 0) {
      throw ApiError.conflict(
        `This farm still has ${plantingCount} planting${plantingCount === 1 ? '' : 's'}. Remove or move them before deleting the farm.`,
      );
    }

    await farmRepository.remove(id, scope);
  },
};
