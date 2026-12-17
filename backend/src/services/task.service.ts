import { plantingRepository } from '../repositories/planting.repository';
import {
  taskRepository,
  type TaskFilters,
  type TaskInput,
} from '../repositories/task.repository';
import { ApiError } from '../utils/ApiError';
import { toTaskView } from '../utils/mappers';
import { scopeFor } from '../utils/scope';
import type { PublicUser, TaskStatus, TaskView } from '../types/domain';

const requirePlanting = async (plantingId: string, user: PublicUser) => {
  const planting = await plantingRepository.findByIdForUser(plantingId, scopeFor(user));
  if (!planting) throw ApiError.notFound('Planting not found.');
  return planting;
};

export const taskService = {
  async list(user: PublicUser, filters: TaskFilters): Promise<TaskView[]> {
    return (await taskRepository.listByUser(scopeFor(user), filters)).map(toTaskView);
  },

  async get(id: string, user: PublicUser): Promise<TaskView> {
    const task = await taskRepository.findByIdForUser(id, scopeFor(user));
    if (!task) throw ApiError.notFound('Task not found.');
    return toTaskView(task);
  },

  async create(user: PublicUser, input: TaskInput): Promise<TaskView> {
    if (input.plantingId) await requirePlanting(input.plantingId, user);
    return toTaskView(await taskRepository.create(user.id, input));
  },

  async update(id: string, user: PublicUser, input: Partial<TaskInput>): Promise<TaskView> {
    const scope = scopeFor(user);
    const existing = await taskRepository.findByIdForUser(id, scope);
    if (!existing) throw ApiError.notFound('Task not found.');

    const plantingId =
      input.plantingId !== undefined ? input.plantingId : existing.planting_id;
    if (plantingId) await requirePlanting(plantingId, user);

    const merged: TaskInput = {
      plantingId,
      title: input.title ?? existing.title,
      type: input.type ?? existing.type,
      dueDate: input.dueDate ?? existing.due_date,
      priority: input.priority ?? existing.priority,
      status: (input.status ?? existing.status) as TaskStatus,
      notes: input.notes !== undefined ? input.notes : existing.notes,
    };

    return toTaskView(await taskRepository.update(id, scope, merged));
  },

  async toggleComplete(id: string, user: PublicUser): Promise<TaskView> {
    const scope = scopeFor(user);
    const existing = await taskRepository.findByIdForUser(id, scope);
    if (!existing) throw ApiError.notFound('Task not found.');

    const nextStatus: TaskStatus = existing.status === 'completed' ? 'pending' : 'completed';
    const updated = await taskRepository.setStatus(id, scope, nextStatus);
    if (!updated) throw ApiError.notFound('Task not found.');
    return toTaskView(updated);
  },

  async remove(id: string, user: PublicUser): Promise<void> {
    const removed = await taskRepository.remove(id, scopeFor(user));
    if (!removed) throw ApiError.notFound('Task not found.');
  },
};
