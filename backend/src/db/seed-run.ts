import { closeDatabase, connectDatabase } from './index';
import { seedDatabase } from './seed';

const main = async (): Promise<void> => {
  await connectDatabase();
  const result = await seedDatabase();
  if (result.seededUsers) {
    console.log('Demo users and workspace data seeded.');
    console.log('  Farmer: amina@mavuno.app / Mavuno2026!');
    console.log('  Admin : admin@mavuno.app / Admin2026!');
  } else {
    console.log('Users already exist or demo seeding is disabled — demo workspace skipped.');
  }
  if (result.seededCrops) console.log('Crop catalog seeded.');
  await closeDatabase();
};

void main().catch((error: unknown) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
