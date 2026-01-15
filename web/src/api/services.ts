import apiClient from './client';
import { Service } from '../types';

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

interface PaginatedResult<T> {
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ServiceFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  hotelId?: number;
  hotel_id?: number; // Alias for compatibility
}

export const servicesApi = {
  async list(filters: ServiceFilters = {}): Promise<PaginatedResult<Service>> {
    // CRITICAL: Determine hotel ID from any alias field
    const hotelId = filters.hotelId || filters.hotel_id;

    // SECURITY: If no hotel selected, return empty result (no global service list allowed)
    if (!hotelId) {
      console.warn('[servicesApi.list] No hotel selected - returning empty result');
      return {
        data: {
          items: [],
          total: 0,
          page: 1,
          limit: 20,
          totalPages: 0,
        },
      };
    }

    const params = new URLSearchParams();
    // ALWAYS include hotel filter - this is mandatory (eBot uses camelCase)
    params.append('ebotHotelId', String(hotelId));

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('serviceNameLike', filters.search);
    if (filters.category) params.append('serviceCategory', filters.category);
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.sortBy) params.append('sort', `${filters.sortBy}:${filters.sortOrder || 'asc'}`);

    // Call eBot API directly (not Laravel BFF)
    const response = await apiClient.get<EbotApiResponse<Service[]>>(`/services?${params}`);

    return {
      data: {
        items: response.data.data || [],
        total: response.data.pagination?.totalItems || 0,
        page: response.data.pagination?.page || 1,
        limit: response.data.pagination?.limit || 20,
        totalPages: response.data.pagination?.totalPages || 1,
      },
    };
  },

  async get(id: number): Promise<{ data: Service }> {
    const response = await apiClient.get<EbotApiResponse<Service>>(`/services/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<Service>): Promise<{ data: Service }> {
    const response = await apiClient.post<EbotApiResponse<Service>>('/services', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<Service>): Promise<{ data: Service }> {
    const response = await apiClient.put<EbotApiResponse<Service>>(`/services/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/services/${id}`);
  },
};
