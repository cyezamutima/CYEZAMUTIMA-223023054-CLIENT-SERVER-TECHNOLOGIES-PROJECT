import type { Request, Response } from 'express';
import { plantingService } from '../services/planting.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { CreatePlantingInput, UpdatePlantingInput } from '../validators/planting.validator';
import type { PlantingFilters } from '../repositories/planting.repository';

export const plantingController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await plantingService.list(req.user!, req.query as unknown as PlantingFilters);
    res.json({ success: true, data, meta: { count: data.length } });
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const data = await plantingService.get(req.params.id, req.user!);
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const data = await plantingService.create(req.user!, req.body as CreatePlantingInput);
    res.status(201).json({ success: true, data });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const data = await plantingService.update(
      req.params.id,
      req.user!,
      req.body as UpdatePlantingInput,
    );
    res.json({ success: true, data });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await plantingService.remove(req.params.id, req.user!);
    res.status(204).send();
  }),
};
