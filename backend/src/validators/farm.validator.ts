import { z } from 'zod';
import { optionalText } from './common.validator';

export const createFarmSchema = z.object({
  name: z.string().trim().min(2, 'Farm name is required').max(100),
  location: optionalText(160),
  sizeHectares: z.number().nonnegative('Size cannot be negative').max(100000).nullable().optional(),
  soilType: optionalText(80),
  climateZone: optionalText(80),
  notes: optionalText(2000),
});

export const updateFarmSchema = createFarmSchema.partial();

export type CreateFarmInput = z.infer<typeof createFarmSchema>;
export type UpdateFarmInput = z.infer<typeof updateFarmSchema>;
