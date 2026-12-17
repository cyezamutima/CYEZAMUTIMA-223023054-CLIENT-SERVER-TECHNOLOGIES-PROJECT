import { z } from 'zod';
import { optionalText } from './common.validator';

export const createCropSchema = z.object({
  name: z.string().trim().min(2, 'Crop name is required').max(100),
  variety: optionalText(100),
  category: z.string().trim().min(2, 'Category is required').max(60),
  season: optionalText(60),
  daysToMaturity: z
    .number()
    .int('Days to maturity must be a whole number')
    .min(1, 'Days to maturity must be at least 1')
    .max(3650),
  plantingMethod: optionalText(80),
  spacing: optionalText(80),
  sunRequirement: optionalText(80),
  waterRequirement: optionalText(80),
  description: optionalText(2000),
  imageUrl: z.string().trim().url('Must be a valid URL').max(500).nullable().optional(),
});

export const updateCropSchema = createCropSchema.partial();

export const cropQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  season: z.string().trim().max(60).optional(),
});

export type CreateCropInput = z.infer<typeof createCropSchema>;
export type UpdateCropInput = z.infer<typeof updateCropSchema>;
