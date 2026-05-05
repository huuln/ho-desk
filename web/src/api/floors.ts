import apiClient from './client';
import { Floor } from '../types';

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

export interface FloorFilters {
  ebotHotelId?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateFloorPayload {
  ebotHotelId: number;
  floorNumber: number;
  floorName?: string;
  description?: string;
}

export interface UpdateFloorPayload {
  floorNumber?: number;
  floorName?: string | null;
  description?: string | null;
}

export const floorsApi = {
  async list(filters: FloorFilters = {}): Promise<Floor[]> {
    const params = new URLSearchParams();
    if (filters.ebotHotelId) params.append('ebotHotelId', String(filters.ebotHotelId));
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<Floor[]>>(`/floors?${params}`);
    return response.data.data || [];
  },

  async get(id: number): Promise<Floor> {
    const response = await apiClient.get<EbotApiResponse<Floor>>(`/floors/${id}`);
    return response.data.data;
  },

  async create(payload: CreateFloorPayload): Promise<Floor> {
    const response = await apiClient.post<EbotApiResponse<Floor>>('/floors', { data: payload });
    return response.data.data;
  },

  async update(id: number, payload: UpdateFloorPayload): Promise<Floor> {
    const response = await apiClient.put<EbotApiResponse<Floor>>(`/floors/${id}`, { data: payload });
    return response.data.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/floors/${id}`);
  },
};
