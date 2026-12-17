import { userRepository, type UserSummary } from '../repositories/user.repository';
import { ApiError } from '../utils/ApiError';
import { toPublicUser } from '../utils/mappers';
import type { PublicUser, Role } from '../types/domain';

export type AdminUserView = PublicUser & {
  farms: number;
  plantings: number;
  tasks: number;
  harvests: number;
};

const toAdminUserView = (row: UserSummary): AdminUserView => ({
  ...toPublicUser(row),
  farms: row.farms,
  plantings: row.plantings,
  tasks: row.tasks,
  harvests: row.harvests,
});

export const userService = {
  async list(): Promise<AdminUserView[]> {
    return (await userRepository.list()).map(toAdminUserView);
  },

  async updateRole(id: string, role: Role, actorId: string): Promise<PublicUser> {
    if (id === actorId && role !== 'admin') {
      throw ApiError.conflict('You cannot remove your own administrator access.');
    }
    const existing = await userRepository.findById(id);
    if (!existing) throw ApiError.notFound('User not found.');
    const updated = await userRepository.updateRole(id, role);
    if (!updated) throw ApiError.notFound('User not found.');
    return toPublicUser(updated);
  },
};
