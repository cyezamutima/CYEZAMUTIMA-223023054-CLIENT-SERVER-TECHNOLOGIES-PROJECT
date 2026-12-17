import type { Request, Response } from 'express';
import { pingDatabase } from '../db';
import { env } from '../config/env';
import { asyncHandler } from '../utils/asyncHandler';

export const healthController = {
  check: asyncHandler(async (_req: Request, res: Response) => {
    const databaseUp = await pingDatabase();
    const database = databaseUp ? 'up' : 'down';
    const healthy = databaseUp;

    res.status(healthy ? 200 : 503).json({
      success: healthy,
      data: {
        status: healthy ? 'ok' : 'degraded',
        service: 'mavuno-api',
        version: '1.0.0',
        environment: env.nodeEnv,
        database,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  }),
};
