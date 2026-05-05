import apiClient from './client';
import { PaymentMethod } from '../types';

interface EbotApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
    duration: number;
    version: string;
  };
}

export interface PaymentMethodFilters {
  ebotHotelId?: number;
  isActive?: boolean;
  type?: string;
  search?: string;
}

export const paymentMethodsApi = {
  async list(filters: PaymentMethodFilters = {}): Promise<{ data: PaymentMethod[] }> {
    if (!filters.ebotHotelId) {
      return { data: [] };
    }
    const params = new URLSearchParams();
    params.append('ebotHotelId', String(filters.ebotHotelId));
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.type) params.append('type', filters.type);
    if (filters.search) params.append('search', filters.search);

    const response = await apiClient.get<EbotApiResponse<PaymentMethod[]>>(`/payment-methods?${params}`);
    return { data: response.data.data || [] };
  },

  async getTypes(): Promise<{ data: string[] }> {
    const response = await apiClient.get<EbotApiResponse<string[]>>('/payment-methods/types');
    return { data: response.data.data || [] };
  },

  async create(data: Partial<PaymentMethod>): Promise<{ data: PaymentMethod }> {
    const response = await apiClient.post<EbotApiResponse<PaymentMethod>>('/payment-methods', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<PaymentMethod>): Promise<{ data: PaymentMethod }> {
    const response = await apiClient.put<EbotApiResponse<PaymentMethod>>(`/payment-methods/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/payment-methods/${id}`);
  },
};
