import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

/**
 * PostgreSQL Connection Placeholder
 * ---------------------------------------------------------------------------
 * Database Coordinator: Fathima (branch: feature/database-integration)
 *
 * This file provides a reusable `pg` connection pool configuration for the HRMS
 * backend. No module tables, schemas, relationships, or seed data are defined here.
 * Once Fathima and the module developers finalize the schema design, SQL
 * migrations and model/repository queries can import `pool` or `query` from here.
 */

const isDbConfigured = Boolean(
  env.db.connectionString || (env.db.host && env.db.database && env.db.user && env.db.password)
);

const poolConfig = env.db.connectionString
  ? {
      connectionString: env.db.connectionString,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }
  : {
      host: env.db.host,
      port: env.db.port,
      database: env.db.database,
      user: env.db.user,
      password: env.db.password,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };

export const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]', err.message);
});

/**
 * Helper wrapper for executing parameterized SQL queries.
 * @param {string} text - Parameterized SQL string
 * @param {Array<any>} [params] - Query parameter values
 */
export function query(text, params) {
  return pool.query(text, params);
}

/**
 * Lightweight connectivity check used by GET /api/health.
 * Fails gracefully when PostgreSQL is not yet configured or running locally.
 */
export async function checkDatabaseConnection() {
  if (!isDbConfigured) {
    return {
      configured: false,
      connected: false,
      status: 'not_configured',
      message: 'Set DB_* variables in backend/.env when PostgreSQL is ready.',
    };
  }

  try {
    await pool.query('SELECT 1');
    return {
      configured: true,
      connected: true,
      status: 'connected',
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      status: 'unreachable',
      message: err.message,
    };
  }
}
