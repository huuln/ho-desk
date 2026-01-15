import apiClient from './client';
import { ApiResponse, IntegrationConnection } from '../types';

export const systemApi = {
  // System Settings
  async getSettings(): Promise<ApiResponse<Record<string, unknown>>> {
    const response = await apiClient.get<ApiResponse<Record<string, unknown>>>('/admin/system-settings');
    return response.data;
  },

  async updateSetting(key: string, value: unknown): Promise<ApiResponse<{ key: string; value: unknown }>> {
    const response = await apiClient.put<ApiResponse<{ key: string; value: unknown }>>(`/admin/system-settings/${key}`, { value });
    return response.data;
  },

  // Integration Connections
  async getConnections(): Promise<ApiResponse<IntegrationConnection[]>> {
    const response = await apiClient.get<ApiResponse<IntegrationConnection[]>>('/admin/system-settings/connections');
    return response.data;
  },

  async createConnection(data: Partial<IntegrationConnection> & { credentials?: Record<string, unknown> }): Promise<ApiResponse<IntegrationConnection>> {
    const response = await apiClient.post<ApiResponse<IntegrationConnection>>('/admin/system-settings/connections', data);
    return response.data;
  },

  async updateConnection(id: number, data: Partial<IntegrationConnection> & { credentials?: Record<string, unknown> }): Promise<ApiResponse<IntegrationConnection>> {
    const response = await apiClient.put<ApiResponse<IntegrationConnection>>(`/admin/system-settings/connections/${id}`, data);
    return response.data;
  },

  async deleteConnection(id: number): Promise<void> {
    await apiClient.delete(`/admin/system-settings/connections/${id}`);
  },
};
