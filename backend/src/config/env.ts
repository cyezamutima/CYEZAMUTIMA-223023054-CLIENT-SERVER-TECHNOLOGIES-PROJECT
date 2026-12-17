import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017',
  mongoDb: process.env.MONGODB_DB ?? 'mavuno',
  mongoTimeoutMs: Number(process.env.MONGODB_TIMEOUT_MS ?? 5000),
  jwtSecret: process.env.JWT_SECRET ?? 'mavuno-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  apiPrefix: process.env.API_PREFIX ?? '/api/v1',
  seedDemoData: (process.env.SEED_DEMO_DATA ?? 'true').toLowerCase() === 'true',
};
