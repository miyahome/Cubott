import pg from 'pg';
const { Pool } = pg;
import dotenv from 'dotenv';
import fs from 'fs/promises';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function runMigration() {
  const client = await pool.connect();
  try {
    // Read migration file
    const migrationSql = await fs.readFile('./migrations/202508120600_drop_legacy_tables.sql', 'utf8');
    
    // Execute migration
    await client.query(migrationSql);
    console.log('Legacy tables dropped successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();