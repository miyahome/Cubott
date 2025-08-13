import pg from 'pg';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";
import { config } from 'dotenv';
import { container } from "./container";

// Load environment variables from .env file
config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

export const db: NodePgDatabase<typeof schema> = drizzle(pool, { schema });

export type DbClient = NodePgDatabase<typeof schema>;

// Register db factory with DI container
container.registerFactory('db', () => db);