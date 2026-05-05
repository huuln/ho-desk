import apiClient from './client';
import { Recommendation } from '../types';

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

export interface RecommendationFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  hotelId?: number;
}

export const recommendationsApi = {
  async list(filters: RecommendationFilters = {}): Promise<PaginatedResult<Recommendation>> {
    const params = new URLSearchParams();

    if (filters.hotelId) params.append('ebotHotelId', String(filters.hotelId));
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<Recommendation[]>>(`/recommendations?${params}`);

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

  async get(id: number): Promise<{ data: Recommendation }> {
    const response = await apiClient.get<EbotApiResponse<Recommendation>>(`/recommendations/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<Recommendation>): Promise<{ data: Recommendation }> {
    const response = await apiClient.post<EbotApiResponse<Recommendation>>('/recommendations', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<Recommendation>): Promise<{ data: Recommendation }> {
    const response = await apiClient.put<EbotApiResponse<Recommendation>>(`/recommendations/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/recommendations/${id}`);
  },

  async getCategories(hotelId?: number): Promise<string[]> {
    const params = hotelId ? `?ebotHotelId=${hotelId}` : '';
    const response = await apiClient.get<EbotApiResponse<string[]>>(`/recommendations/categories${params}`);
    return response.data.data || [];
  },
};
