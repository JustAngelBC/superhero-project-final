import 'dotenv/config';
import type { Knex } from 'knex';

const sharedConfig = {
  client: 'pg',
  migrations: {
    directory: './db/migrations',
    tableName: 'knex_migrations',
    extension: 'ts',
  },
  seeds: {
    directory: './db/seeds',
    extension: 'ts',
  },
  pool: {
    min: 2,
    max: 10,
  },
};

const knexConfig: Record<'development' | 'production', Knex.Config> = {
  development: {
    ...sharedConfig,
    connection: {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'techstore',
    },
  },
  production: {
    ...sharedConfig,
    connection: process.env.DATABASE_URL || '',
  },
};

export default knexConfig;
