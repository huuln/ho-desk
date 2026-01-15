import apiClient from './client';
import { Hotel } from '../types';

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

// Transform eBot API response to our internal format
interface PaginatedResult<T> {
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface HotelFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  city?: string;
  country?: string;
  sort?: string; // eBot uses sort instead of sortBy/sortOrder
}

export const hotelsApi = {
  async list(filters: HotelFilters = {}): Promise<PaginatedResult<Hotel>> {
    const params = new URLSearchParams();

    // eBot API uses camelCase for query params
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('hotelNameLike', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.city) params.append('city', filters.city);
    if (filters.sort) params.append('sort', filters.sort);

    const response = await apiClient.get<EbotApiResponse<Hotel[]>>(`/hotels?${params}`);

    // Transform eBot response to our format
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

  async get(id: number): Promise<{ data: Hotel }> {
    const response = await apiClient.get<EbotApiResponse<Hotel>>(`/hotels/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<Hotel>): Promise<{ data: Hotel }> {
    // eBot API expects { data: {...} } wrapper for POST/PUT
    const response = await apiClient.post<EbotApiResponse<Hotel>>('/hotels', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<Hotel>): Promise<{ data: Hotel }> {
    const response = await apiClient.put<EbotApiResponse<Hotel>>(`/hotels/${id}`, { data });
    return { data: response.data.data };
  },

  async updateStatus(id: number, status: string): Promise<{ data: Hotel }> {
    const response = await apiClient.patch<EbotApiResponse<Hotel>>(`/hotels/${id}/status`, { status });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/hotels/${id}`);
  },
};
