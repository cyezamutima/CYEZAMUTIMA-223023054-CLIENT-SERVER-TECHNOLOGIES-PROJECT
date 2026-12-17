import { z } from 'zod';
import { dateString, optionalText, queryBoolean, uuid } from './common.validator';

export const PLANTING_STATUSES = ['planned', 'planted', 'growing', 'harvested', 'failed'] as const;

export const createPlantingSchema = z.object({
  farmId: uuid,
  cropId: uuid,
  label: optionalText(120),
  areaHectares: z.number().nonnegative('Area cannot be negative').max(100000).nullable().optional(),
  plantingDate: dateString,
  expectedHarvestDate: dateString.nullable().optional(),
  quantity: z.number().int('Quantity must be a whole number').nonnegative().max(10000000).nullable().optional(),
  status: z.enum(PLANTING_STATUSES).optional(),
  notes: optionalText(2000),
});

export const updatePlantingSchema = createPlantingSchema.partial();

export const plantingQuerySchema = z.object({
  status: z.enum(PLANTING_STATUSES).optional(),
  farmId: uuid.optional(),
  cropId: uuid.optional(),
  upcoming: queryBoolean,
});

export type CreatePlantingInput = z.infer<typeof createPlantingSchema>;
export type UpdatePlantingInput = z.infer<typeof updatePlantingSchema>;
