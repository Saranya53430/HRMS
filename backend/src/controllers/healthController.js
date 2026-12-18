import { env } from '../config/env.js';
import { checkDatabaseConnection } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * GET /api/health
 * Returns server uptime, environment, and PostgreSQL connection placeholder status.
 */
export async function getHealthStatus(_req, res, next) {
  try {
    const database = await checkDatabaseConnection();

    return sendSuccess(res, {
      message: 'HRMS API is running',
      data: {
        status: 'ok',
        environment: env.nodeEnv,
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        database,
      },
    });
  } catch (error) {
    return next(error);
  }
}
