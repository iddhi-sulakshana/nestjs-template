import { DataSource } from 'typeorm';
import { seedUsers } from './user.seed';

async function runSeed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [__dirname + '/../entities/*.entity{.ts,.js}'],
    synchronize: false,
  });

  await dataSource.initialize();
  console.log('Database connected for seeding.');

  await seedUsers(dataSource);

  await dataSource.destroy();
  console.log('Seeding completed.');
  process.exit(0);
}

runSeed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
