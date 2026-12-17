import type { Request, Response } from 'express';
import { harvestService } from '../services/harvest.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { CreateHarvestInput, UpdateHarvestInput } from '../validators/harvest.validator';
import type { HarvestFilters } from '../repositories/harvest.repository';

export const harvestController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await harvestService.list(req.user!, req.query as unknown as HarvestFilters);
    res.json({ success: true, data, meta: { count: data.length } });
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const data = await harvestService.get(req.params.id, req.user!);
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const data = await harvestService.create(req.user!, req.body as CreateHarvestInput);
    res.status(201).json({ success: true, data });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const data = await harvestService.update(
      req.params.id,
      req.user!,
      req.body as UpdateHarvestInput,
    );
    res.json({ success: true, data });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await harvestService.remove(req.params.id, req.user!);
    res.status(204).send();
  }),
};
