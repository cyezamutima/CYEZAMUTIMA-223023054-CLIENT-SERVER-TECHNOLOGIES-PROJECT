import type { Request, Response } from 'express';
import { cropService } from '../services/crop.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { CreateCropInput, UpdateCropInput } from '../validators/crop.validator';
import type { CropFilters } from '../repositories/crop.repository';

export const cropController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await cropService.list(req.query as unknown as CropFilters);
    res.json({
      success: true,
      data: result.items,
      meta: {
        count: result.total,
        categories: result.categories,
        seasons: result.seasons,
      },
    });
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const data = await cropService.get(req.params.id);
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const data = await cropService.create(req.body as CreateCropInput);
    res.status(201).json({ success: true, data });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const data = await cropService.update(req.params.id, req.body as UpdateCropInput);
    res.json({ success: true, data });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await cropService.remove(req.params.id);
    res.status(204).send();
  }),
};
