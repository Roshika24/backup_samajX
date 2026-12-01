/**
 * PostgreSQL connection pool — single shared instance.
 *
 * Usage:
 *   const pool = require('../db/pool');
 *   const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
 */

const { Pool } = require('pg');
const config = require('../config');

const connectionString = config.db.connectionString;
const requiresSsl =
  process.env.DB_SSL === 'true' ||
  /sslmode=require/i.test(connectionString) ||
  /\.(render\.com|neon\.tech|supabase\.co)/i.test(connectionString);

const pool = new Pool({
  connectionString,
  ...(requiresSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

// Log connection issues in dev (non-fatal, the pool retries)
pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

module.exports = pool;
