import apiClient from './client';
import { Promotion } from '../types';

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
  };
}

export interface PromotionFilters {
  ebotHotelId?: number;
  isActive?: boolean;
  discountType?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const promotionsApi = {
  async list(filters: PromotionFilters = {}): Promise<{ data: { items: Promotion[]; total: number; page: number; limit: number } }> {
    if (!filters.ebotHotelId) {
      return { data: { items: [], total: 0, page: 1, limit: 20 } };
    }
    const params = new URLSearchParams();
    params.append('ebotHotelId', String(filters.ebotHotelId));
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.discountType) params.append('discountType', filters.discountType);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response = await apiClient.get<EbotApiResponse<Promotion[]>>(`/promotions?${params}`);
    const items = response.data.data || [];
    const pagination = response.data.pagination;
    return { data: { items, total: pagination?.totalItems || items.length, page: pagination?.page || 1, limit: pagination?.limit || 20 } };
  },

  async get(id: number): Promise<{ data: Promotion }> {
    const response = await apiClient.get<EbotApiResponse<Promotion>>(`/promotions/${id}`);
    return { data: response.data.data };
  },

  async create(data: CreatePromotionData): Promise<{ data: Promotion }> {
    const response = await apiClient.post<EbotApiResponse<Promotion>>('/promotions', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<CreatePromotionData>): Promise<{ data: Promotion }> {
    const response = await apiClient.put<EbotApiResponse<Promotion>>(`/promotions/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/promotions/${id}`);
  },
};

export interface CreatePromotionData {
  ebotHotelId: number;
  promotionCode: string;
  promotionName: string;
  discountType: string;
  discountValue: number;
  startDate: string;
  endDate: string;
  minNights?: number | null;
  minAmount?: number | null;
  maxDiscount?: number | null;
  applicableDays?: string | null;
  applicableRoomTypes?: string | null;
  isActive?: boolean;
  description?: string | null;
  usageLimit?: number | null;
}
