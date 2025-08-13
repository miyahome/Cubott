import pg from 'pg';
const { Pool } = pg;
import dotenv from 'dotenv';
import fs from 'fs/promises';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function runBackfill() {
  const client = await pool.connect();
  try {
    // Read backfill script
    const sql = await fs.readFile('./scripts/backfill_customer_vehicle_id.sql', 'utf8');
    
    // Execute backfill
    await client.query(sql);
    console.log('Customer vehicle IDs backfilled successfully');
  } catch (error) {
    console.error('Backfill failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

runBackfill();