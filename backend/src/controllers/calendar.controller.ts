import type { Request, Response } from 'express';
import { calendarService } from '../services/calendar.service';
import { asyncHandler } from '../utils/asyncHandler';

export const calendarController = {
  monthly: asyncHandler(async (req: Request, res: Response) => {
    const result = await calendarService.monthly(
      req.user!,
      (req.query as { month?: string }).month,
    );
    res.json({
      success: true,
      data: {
        month: result.month,
        start: result.start,
        end: result.end,
        events: result.events,
      },
      meta: {
        count: result.events.length,
        counts: result.counts,
      },
    });
  }),
};
