import apiClient from './client';
import { Customer } from '../types';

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

export interface CustomerFilters {
  page?: number;
  limit?: number;
  search?: string;
  hotelId?: number; // Filter by eBot hotel ID (hotels.id)
  customerCode?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  nationality?: string;
  customerType?: string;
  vipStatus?: boolean;
  idVerified?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface VerifyIdPayload {
  idType: string;
  idNumber: string;
  idVerified: boolean;
  verificationNotes?: string;
}

export const customersApi = {
  async list(filters: CustomerFilters = {}): Promise<PaginatedResult<Customer>> {
    const params = new URLSearchParams();

    // Pagination params
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    // Hotel filter - uses eBot hotel ID (hotels.id -> ebot_hotel_id in customers)
    if (filters.hotelId) params.append('hotelId', String(filters.hotelId));

    // Filter params - use eBot camelCase params
    if (filters.search) params.append('search', filters.search);
    if (filters.customerCode) params.append('customerCode', filters.customerCode);
    if (filters.firstname) params.append('firstname', filters.firstname);
    if (filters.lastname) params.append('lastname', filters.lastname);
    if (filters.email) params.append('email', filters.email);
    if (filters.phone) params.append('phone', filters.phone);
    if (filters.customerType) params.append('customerType', filters.customerType);
    if (filters.vipStatus !== undefined) params.append('vipStatus', String(filters.vipStatus));
    if (filters.idVerified !== undefined) params.append('idVerified', String(filters.idVerified));

    // Sort params
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    // Call eBot API directly (not Laravel BFF)
    const response = await apiClient.get<EbotApiResponse<Customer[]>>(`/customers?${params}`);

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

  async get(id: number): Promise<{ data: Customer }> {
    const response = await apiClient.get<EbotApiResponse<Customer>>(`/customers/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<Customer>): Promise<{ data: Customer }> {
    const response = await apiClient.post<EbotApiResponse<Customer>>('/customers', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<Customer>): Promise<{ data: Customer }> {
    const response = await apiClient.put<EbotApiResponse<Customer>>(`/customers/${id}`, { data });
    return { data: response.data.data };
  },

  async verifyId(id: number): Promise<{ data: Customer }> {
    const response = await apiClient.post<EbotApiResponse<Customer>>(`/customers/${id}/verify-id`);
    return { data: response.data.data };
  },
};
