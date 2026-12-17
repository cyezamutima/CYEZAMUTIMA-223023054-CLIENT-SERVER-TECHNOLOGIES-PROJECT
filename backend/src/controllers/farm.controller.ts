import type { Request, Response } from 'express';
import { farmService } from '../services/farm.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { CreateFarmInput, UpdateFarmInput } from '../validators/farm.validator';

export const farmController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await farmService.list(req.user!);
    res.json({ success: true, data, meta: { count: data.length } });
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const data = await farmService.get(req.params.id, req.user!);
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const data = await farmService.create(req.user!, req.body as CreateFarmInput);
    res.status(201).json({ success: true, data });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const data = await farmService.update(req.params.id, req.user!, req.body as UpdateFarmInput);
    res.json({ success: true, data });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await farmService.remove(req.params.id, req.user!);
    res.status(204).send();
  }),
};
