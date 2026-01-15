import apiClient from './client';
import { ApiResponse, AuditLog, PaginatedData } from '../types';

export interface AuditLogFilters {
  page?: number;
  limit?: number;
  entity?: string;
  action?: string;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface AuditFiltersResponse {
  entities: string[];
  actions: string[];
}

export const auditLogsApi = {
  async list(filters: AuditLogFilters = {}): Promise<ApiResponse<PaginatedData<AuditLog>>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });
    const response = await apiClient.get<ApiResponse<PaginatedData<AuditLog>>>(`/admin/audit-logs?${params}`);
    return response.data;
  },

  async get(id: number): Promise<ApiResponse<AuditLog>> {
    const response = await apiClient.get<ApiResponse<AuditLog>>(`/admin/audit-logs/${id}`);
    return response.data;
  },

  async getFilters(): Promise<ApiResponse<AuditFiltersResponse>> {
    const response = await apiClient.get<ApiResponse<AuditFiltersResponse>>('/admin/audit-logs/filters');
    return response.data;
  },
};
