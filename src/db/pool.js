const useInMemory = String(process.env.USE_IN_MEMORY_DB || '').toLowerCase() === 'true';
let pool;

if (useInMemory) {
  const { newDb } = require('pg-mem');
  const mem = newDb();
  const adapter = mem.adapters.createPg();
  const { Pool: MemPool } = adapter;
  pool = new MemPool();
} else {
  const { Pool } = require('pg');
  pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    database: process.env.PGDATABASE || 'hrms',
    max: 10,
    idleTimeoutMillis: 30000,
  });
}

async function initializeSchema() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        position TEXT,
        department TEXT,
        salary NUMERIC(12,2) DEFAULT 0,
        role TEXT NOT NULL CHECK (role IN ('admin','user')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, initializeSchema };


