import apiClient from './client';
import { FAQ } from '../types';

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

export interface FaqFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  hotelId?: number;
  hotel_id?: number; // Alias for compatibility
  langId?: number; // Language ID - required for eBot FAQs
}

export interface SortOrderItem {
  id: number;
  sortOrder: number;
}

// Default language ID (Vietnamese = 1)
const DEFAULT_LANG_ID = 1;

export const faqsApi = {
  async list(filters: FaqFilters = {}): Promise<PaginatedResult<FAQ>> {
    // CRITICAL: langId is REQUIRED for eBot FAQs API
    const langId = filters.langId || DEFAULT_LANG_ID;

    // Hotel ID - FAQs use PMS hotel_id (sourcePmsId from hotels table)
    // Frontend passes pmsHotelId via hotelId filter
    const hotelId = filters.hotelId || filters.hotel_id;

    const params = new URLSearchParams();
    // ALWAYS include langId - this is mandatory for eBot FAQs
    params.append('langId', String(langId));

    // Filter by hotel if specified (ebotHotelId maps to hotel_id in ebot_faqs table)
    if (hotelId) {
      params.append('ebotHotelId', String(hotelId));
    }

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    // eBot uses 'search' for full-text search across question/answer/keyword_search
    if (filters.search) params.append('search', filters.search);
    // eBot FAQ doesn't have category filter - skip
    // if (filters.category) params.append('category', filters.category);
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    // Call eBot API directly (not Laravel BFF)
    const response = await apiClient.get<EbotApiResponse<FAQ[]>>(`/faqs?${params}`);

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

  async get(id: number): Promise<{ data: FAQ }> {
    const response = await apiClient.get<EbotApiResponse<FAQ>>(`/faqs/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<FAQ>): Promise<{ data: FAQ }> {
    const response = await apiClient.post<EbotApiResponse<FAQ>>('/faqs', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<FAQ>): Promise<{ data: FAQ }> {
    const response = await apiClient.put<EbotApiResponse<FAQ>>(`/faqs/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/faqs/${id}`);
  },

  async updateSortOrder(items: SortOrderItem[]): Promise<{ data: { message: string } }> {
    const response = await apiClient.patch<EbotApiResponse<{ message: string }>>('/faqs/sort-order', { items });
    return { data: response.data.data };
  },
};
