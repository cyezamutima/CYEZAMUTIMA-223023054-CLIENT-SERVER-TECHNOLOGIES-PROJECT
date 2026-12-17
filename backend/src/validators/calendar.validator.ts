import { monthString } from './common.validator';
import { z } from 'zod';

export const calendarQuerySchema = z.object({
  month: monthString.optional(),
});
