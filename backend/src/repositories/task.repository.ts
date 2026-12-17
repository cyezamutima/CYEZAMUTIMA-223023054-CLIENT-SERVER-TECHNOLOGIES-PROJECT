import type { Document } from 'mongodb';
import { collections, toRow, toRows } from '../db';
import type { TaskPriority, TaskRow, TaskStatus, TaskType } from '../types/domain';
import { idMatch, ownerMatch } from '../utils/scope';
import { addDays, todayISO } from '../utils/dates';

/** Emulate the old planting/crop SQL joins used for display labels. */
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
  { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: '_owner' } },
  {
    $addFields: {
      planting_label: {
        $ifNull: [{ $arrayElemAt: ['$_planting.label', 0] }, { $arrayElemAt: ['$_crop.name', 0] }],
      },
      crop_name: { $arrayElemAt: ['$_crop.name', 0] },
      owner_name: { $arrayElemAt: ['$_owner.name', 0] },
    },
  },
  { $project: { _planting: 0, _crop: 0, _owner: 0 } },
];

const withRanks: Document[] = [
  {
    $addFields: {
      _statusRank: { $cond: [{ $eq: ['$status', 'pending'] }, 0, 1] },
      _priorityRank: {
        $switch: {
          branches: [
            { case: { $eq: ['$priority', 'high'] }, then: 0 },
            { case: { $eq: ['$priority', 'medium'] }, then: 1 },
          ],
          default: 2,
        },
      },
    },
  },
];

const withoutRanks: Document = { $project: { _statusRank: 0, _priorityRank: 0 } };

export interface TaskInput {
  plantingId?: string | null;
  title: string;
  type: TaskType;
  dueDate: string;
  priority: TaskPriority;
  status?: TaskStatus;
  notes?: string | null;
}

export interface TaskFilters {
  status?: TaskStatus;
  type?: TaskType;
  from?: string;
  to?: string;
}

const toTaskDocument = (input: TaskInput, timestamp: string): Document => ({
  planting_id: input.plantingId ?? null,
  title: input.title,
  type: input.type,
  due_date: input.dueDate,
  priority: input.priority,
  status: input.status ?? 'pending',
  notes: input.notes ?? null,
  updated_at: timestamp,
});

const buildQuery = (ownerId: string | undefined, filters: TaskFilters): Document => {
  const query: Document = { ...ownerMatch(ownerId) };
  if (filters.status) query.status = filters.status;
  if (filters.type) query.type = filters.type;
  if (filters.from || filters.to) {
    const dueDate: Document = {};
    if (filters.from) dueDate.$gte = filters.from;
    if (filters.to) dueDate.$lte = filters.to;
    query.due_date = dueDate;
  }
  return query;
};

export const taskRepository = {
  async listByUser(ownerId: string | undefined, filters: TaskFilters = {}): Promise<TaskRow[]> {
    const rows = await collections.tasks
      .aggregate([
        { $match: buildQuery(ownerId, filters) },
        ...withRanks,
        ...withRelations,
        { $sort: { _statusRank: 1, due_date: 1, created_at: 1 } },
        withoutRanks,
      ])
      .toArray();
    return toRows<TaskRow>(rows);
  },

  async findByIdForUser(id: string, ownerId?: string): Promise<TaskRow | null> {
    const rows = await collections.tasks
      .aggregate([{ $match: idMatch(id, ownerId) }, ...withRelations])
      .toArray();
    return toRow<TaskRow>(rows[0] ?? null);
  },

  async create(userId: string, input: TaskInput): Promise<TaskRow> {
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    await collections.tasks.insertOne({
      _id: id,
      user_id: userId,
      ...toTaskDocument(input, timestamp),
      completed_at: input.status === 'completed' ? timestamp : null,
      created_at: timestamp,
    });
    return (await this.findByIdForUser(id)) as TaskRow;
  },

  async update(id: string, ownerId: string | undefined, input: TaskInput): Promise<TaskRow> {
    const timestamp = new Date().toISOString();
    await collections.tasks.updateOne(
      idMatch(id, ownerId),
      {
        $set: {
          ...toTaskDocument(input, timestamp),
          completed_at: input.status === 'completed' ? timestamp : null,
        },
      },
    );
    return (await this.findByIdForUser(id, ownerId)) as TaskRow;
  },

  async setStatus(id: string, ownerId: string | undefined, status: TaskStatus): Promise<TaskRow | null> {
    const timestamp = new Date().toISOString();
    await collections.tasks.updateOne(
      idMatch(id, ownerId),
      {
        $set: {
          status,
          completed_at: status === 'completed' ? timestamp : null,
          updated_at: timestamp,
        },
      },
    );
    return this.findByIdForUser(id, ownerId);
  },

  async remove(id: string, ownerId?: string): Promise<boolean> {
    const result = await collections.tasks.deleteOne(idMatch(id, ownerId));
    return result.deletedCount > 0;
  },

  async countPendingByUser(ownerId?: string): Promise<number> {
    return collections.tasks.countDocuments({ ...ownerMatch(ownerId), status: 'pending' });
  },

  async countOverdueByUser(ownerId?: string): Promise<number> {
    return collections.tasks.countDocuments({
      ...ownerMatch(ownerId),
      status: 'pending',
      due_date: { $lt: todayISO() },
    });
  },

  async countPendingDueWithin(ownerId: string | undefined, days: number): Promise<number> {
    return collections.tasks.countDocuments({
      ...ownerMatch(ownerId),
      status: 'pending',
      due_date: { $lte: addDays(todayISO(), days) },
    });
  },

  async nextTasks(ownerId: string | undefined, limit = 5): Promise<TaskRow[]> {
    const rows = await collections.tasks
      .aggregate([
        { $match: { ...ownerMatch(ownerId), status: 'pending' } },
        ...withRanks,
        ...withRelations,
        { $sort: { due_date: 1, _priorityRank: 1 } },
        { $limit: limit },
        withoutRanks,
      ])
      .toArray();
    return toRows<TaskRow>(rows);
  },

  async listInDateRange(ownerId: string | undefined, start: string, end: string): Promise<TaskRow[]> {
    const rows = await collections.tasks
      .aggregate([
        { $match: { ...ownerMatch(ownerId), due_date: { $gte: start, $lte: end } } },
        ...withRelations,
        { $sort: { due_date: 1 } },
      ])
      .toArray();
    return toRows<TaskRow>(rows);
  },
};
