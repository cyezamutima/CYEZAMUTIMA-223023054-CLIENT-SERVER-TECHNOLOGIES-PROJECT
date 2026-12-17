import type { Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';
import type { TaskFilters } from '../repositories/task.repository';

export const taskController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await taskService.list(req.user!, req.query as unknown as TaskFilters);
    res.json({ success: true, data, meta: { count: data.length } });
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const data = await taskService.get(req.params.id, req.user!);
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const data = await taskService.create(req.user!, req.body as CreateTaskInput);
    res.status(201).json({ success: true, data });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const data = await taskService.update(req.params.id, req.user!, req.body as UpdateTaskInput);
    res.json({ success: true, data });
  }),

  toggleComplete: asyncHandler(async (req: Request, res: Response) => {
    const data = await taskService.toggleComplete(req.params.id, req.user!);
    res.json({ success: true, data });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await taskService.remove(req.params.id, req.user!);
    res.status(204).send();
  }),
};
