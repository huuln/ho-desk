import apiClient from './client';
import { PmsSystem } from '../types';

// eBot API Response format
interface EbotApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
    duration: number;
    version: string;
  };
  pagination?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface PmsSystemFilters {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export const pmsSystemsApi = {
  /**
   * GET /api/v1/pms-systems
   * List all PMS Systems (for dropdown)
   */
  async list(filters: PmsSystemFilters = {}): Promise<{ data: PmsSystem[] }> {
    const params = new URLSearchParams();

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));

    const queryString = params.toString();
    const url = queryString ? `/pms-systems?${queryString}` : '/pms-systems';

    const response = await apiClient.get<EbotApiResponse<PmsSystem[]>>(url);

    return {
      data: response.data.data || [],
    };
  },

  /**
   * Get active PMS systems only (convenience method for dropdowns)
   */
  async listActive(): Promise<{ data: PmsSystem[] }> {
    return this.list({ isActive: true });
  },
};
