import { collections, toRow, toRows } from '../db';
import type { Role, UserRow } from '../types/domain';

export interface UserSummary extends UserRow {
  farms: number;
  plantings: number;
  tasks: number;
  harvests: number;
}

export const userRepository = {
  async findByEmail(email: string): Promise<UserRow | null> {
    return toRow<UserRow>(await collections.users.findOne({ email }));
  },

  async findById(id: string): Promise<UserRow | null> {
    return toRow<UserRow>(await collections.users.findOne({ _id: id }));
  },

  /** Admin catalogue of accounts with their record counts. */
  async list(): Promise<UserSummary[]> {
    const rows = await collections.users
      .aggregate([
        {
          $lookup: {
            from: 'farms',
            localField: '_id',
            foreignField: 'user_id',
            as: '_farms',
          },
        },
        {
          $lookup: {
            from: 'plantings',
            localField: '_id',
            foreignField: 'user_id',
            as: '_plantings',
          },
        },
        {
          $lookup: {
            from: 'tasks',
            localField: '_id',
            foreignField: 'user_id',
            as: '_tasks',
          },
        },
        {
          $lookup: {
            from: 'harvests',
            localField: '_id',
            foreignField: 'user_id',
            as: '_harvests',
          },
        },
        {
          $addFields: {
            farms: { $size: '$_farms' },
            plantings: { $size: '$_plantings' },
            tasks: { $size: '$_tasks' },
            harvests: { $size: '$_harvests' },
          },
        },
        { $project: { _farms: 0, _plantings: 0, _tasks: 0, _harvests: 0 } },
        { $sort: { created_at: 1 } },
      ])
      .toArray();
    return toRows<UserSummary>(rows);
  },

  async updateRole(id: string, role: Role): Promise<UserRow | null> {
    await collections.users.updateOne(
      { _id: id },
      { $set: { role, updated_at: new Date().toISOString() } },
    );
    return this.findById(id);
  },

  async create(input: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role?: Role;
  }): Promise<UserRow> {
    const timestamp = new Date().toISOString();
    await collections.users.insertOne({
      _id: input.id,
      name: input.name,
      email: input.email,
      password_hash: input.passwordHash,
      role: input.role ?? 'user',
      created_at: timestamp,
      updated_at: timestamp,
    });
    return (await this.findById(input.id)) as UserRow;
  },
};
