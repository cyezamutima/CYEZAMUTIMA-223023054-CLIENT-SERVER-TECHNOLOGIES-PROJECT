import { z } from 'zod';
import { dateString, optionalText, uuid } from './common.validator';

export const TASK_TYPES = [
  'watering',
  'fertilizing',
  'weeding',
  'pest_control',
  'pruning',
  'other',
] as const;

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;
export const TASK_STATUSES = ['pending', 'completed', 'skipped'] as const;

export const createTaskSchema = z.object({
  plantingId: uuid.nullable().optional(),
  title: z.string().trim().min(2, 'Task title is required').max(160),
  type: z.enum(TASK_TYPES),
  dueDate: dateString,
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES).optional(),
  notes: optionalText(2000),
});

export const updateTaskSchema = createTaskSchema.partial();

export const taskQuerySchema = z.object({
  status: z.enum(TASK_STATUSES).optional(),
  type: z.enum(TASK_TYPES).optional(),
  from: dateString.optional(),
  to: dateString.optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
