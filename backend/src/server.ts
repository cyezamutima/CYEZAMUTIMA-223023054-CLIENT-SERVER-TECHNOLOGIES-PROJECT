import { createApp } from './app';
import { env } from './config/env';
import { closeDatabase, connectDatabase } from './db';
import { seedDatabase } from './db/seed';

const start = async (): Promise<void> => {
  await connectDatabase();
  const seedResult = await seedDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log('');
    console.log('  🌱 Mavuno API is running');
    console.log(`     Local:      http://localhost:${env.port}${env.apiPrefix}`);
    console.log(`     Swagger UI: http://localhost:${env.port}/api-docs`);
    console.log(`     Health:     http://localhost:${env.port}${env.apiPrefix}/health`);
    console.log(`     MongoDB:    ${env.mongoDb}`);
    if (seedResult.seededUsers || seedResult.seededCrops) {
      console.log('     Demo data:  seeded on first run');
    }
    console.log('');
  });

  const shutdown = () => {
    server.close(async () => {
      await closeDatabase();
      console.log('Mavuno API stopped.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

void start().catch((error: unknown) => {
  console.error('Failed to start Mavuno API:', error);
  process.exit(1);
});
