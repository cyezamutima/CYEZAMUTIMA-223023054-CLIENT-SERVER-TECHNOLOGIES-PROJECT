import { z } from 'zod';
import { dateString, optionalText, uuid } from './common.validator';

export const HARVEST_QUALITIES = ['A', 'B', 'C'] as const;

export const createHarvestSchema = z.object({
  plantingId: uuid,
  harvestDate: dateString,
  quantity: z.number().positive('Quantity must be greater than zero').max(10000000),
  unit: z.string().trim().min(1, 'Unit is required').max(20),
  quality: z.enum(HARVEST_QUALITIES),
  notes: optionalText(2000),
});

export const updateHarvestSchema = createHarvestSchema.partial();

export const harvestQuerySchema = z.object({
  from: dateString.optional(),
  to: dateString.optional(),
  cropId: uuid.optional(),
  farmId: uuid.optional(),
});

export type CreateHarvestInput = z.infer<typeof createHarvestSchema>;
export type UpdateHarvestInput = z.infer<typeof updateHarvestSchema>;
