import apiClient from './client';
import { ApiResponse, AuditLog, AuditLogStats, PaginatedData } from '../types';

export interface AuditLogFilters {
  page?: number;
  limit?: number;
  hotelId?: number;
  action?: string;
  entityType?: string;
  entityId?: string;
  actorType?: string;
  actorId?: string;
  channel?: string;
  status?: string;
  requestId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const auditLogsApi = {
  async list(filters: AuditLogFilters = {}): Promise<ApiResponse<PaginatedData<AuditLog>>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });
    // API returns { data: AuditLog[], pagination: { totalItems, page, limit, ... } }
    // Transform to PaginatedData format expected by frontend
    const response = await apiClient.get<any>(`/audit-logs?${params}`);
    const raw = response.data;
    return {
      success: raw.success,
      data: {
        items: raw.data || [],
        total: raw.pagination?.totalItems || 0,
        page: raw.pagination?.page || 1,
        limit: raw.pagination?.limit || 20,
      },
      meta: raw.meta,
    };
  },

  async get(id: number): Promise<ApiResponse<AuditLog>> {
    const response = await apiClient.get<ApiResponse<AuditLog>>(`/audit-logs/${id}`);
    return response.data;
  },

  async getStats(hotelId?: number): Promise<ApiResponse<AuditLogStats[]>> {
    const params = hotelId ? `?hotelId=${hotelId}` : '';
    const response = await apiClient.get<ApiResponse<AuditLogStats[]>>(`/audit-logs/stats${params}`);
    return response.data;
  },
};
