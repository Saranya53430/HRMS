import { AppError } from '../utils/apiResponse.js';

/**
 * Handles requests to undefined API endpoints.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}
