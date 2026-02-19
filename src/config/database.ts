import { DataSource, DataSourceOptions } from 'typeorm';
import { SnakeCaseNamingStrategy } from '../utils/snakeCaseNaming.strategy';
import * as entities from '../entities';

// Use explicit connection parameters to avoid issues with dot in username
export const databaseConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_DATABASE || 'postgres',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  entities: Object.values(entities),
  migrations: ['src/migrations/**/*.ts'],
  synchronize: false, // Disable for Supabase (RLS policies conflict with auto-sync)
  logging: process.env.NODE_ENV === 'development',
  namingStrategy: new SnakeCaseNamingStrategy(),
  // Supabase requires SSL for all connections
  ssl: process.env.DB_HOST?.includes('supabase.com')
    ? { rejectUnauthorized: false }
    : (process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false),
  extra: {
    max: 20, // Maximum number of connections in the pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
};

export const AppDataSource = new DataSource(databaseConfig);
