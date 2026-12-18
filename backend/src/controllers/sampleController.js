import { getStarterOverview } from '../services/sampleService.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * GET /api/sample
 * Example controller demonstrating structured REST responses.
 */
export function getSampleData(_req, res, next) {
  try {
    const overview = getStarterOverview();
    return sendSuccess(res, {
      message: 'Sample HRMS starter endpoint',
      data: overview,
    });
  } catch (error) {
    return next(error);
  }
}
