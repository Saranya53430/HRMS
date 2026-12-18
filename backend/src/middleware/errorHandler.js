import { env } from '../config/env.js';

/**
 * Centralized Express error-handling middleware.
 * All route/controller errors passed via next(err) arrive here.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (env.nodeEnv !== 'test') {
    console.error(`[API Error ${statusCode}]`, message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
    ...(env.nodeEnv === 'development' && err.stack ? { stack: err.stack } : {}),
  });
}
