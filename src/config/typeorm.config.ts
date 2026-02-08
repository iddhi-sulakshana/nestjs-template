import { DataSource } from 'typeorm';

/**
 * TypeORM CLI data source configuration.
 * Used for running migrations via CLI commands.
 * Bun loads .env automatically, so no dotenv import is needed.
 */
export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [__dirname + '/../database/entities/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
  synchronize: false,
});
