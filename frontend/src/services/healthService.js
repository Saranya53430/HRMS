import { apiRequest } from './apiClient';

/**
 * Service functions for checking backend API connectivity.
 */
export async function fetchHealthStatus() {
  return apiRequest('/health');
}

export async function fetchSampleMessage() {
  return apiRequest('/sample');
}
