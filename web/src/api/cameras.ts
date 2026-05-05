import apiClient from './client';

/**
 * Cameras API Client
 *
 * Manages AI cameras for guest recognition (Hawkwise integration)
 */

// Types
export interface Camera {
  id: number;
  hotel_id: number;
  name: string;
  hawkwise_camera_uuid: string;
  location: string | null;
  camera_type: string;
  ip_address: string | null;
  model: string | null;
  resolution: string | null;
  direction: 'IN' | 'OUT' | 'BOTH';
  status: string;
  is_auto_checkin_enabled: boolean;
  min_confident_score: number;
  last_event_at: string | null;
  last_event_person_name: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCameraData {
  hotel_id: number;
  name: string;
  hawkwise_camera_uuid: string;
  location?: string;
  camera_type?: string;
  direction?: 'IN' | 'OUT' | 'BOTH';
  ip_address?: string;
  model?: string;
  resolution?: string;
  status?: string;
  is_auto_checkin_enabled?: boolean;
  min_confident_score?: number;
  notes?: string;
}

export interface UpdateCameraData {
  name?: string;
  location?: string;
  camera_type?: string;
  direction?: 'IN' | 'OUT' | 'BOTH';
  ip_address?: string;
  model?: string;
  resolution?: string;
  status?: string;
  is_auto_checkin_enabled?: boolean;
  min_confident_score?: number;
  notes?: string;
}

// eBot API Response format
interface EbotApiResponse<T> {
  success: boolean;
  data: T;
}

export const camerasApi = {
  async list(hotelId?: number): Promise<{ data: Camera[] }> {
    const params = hotelId ? `?hotelId=${hotelId}` : '';
    const response = await apiClient.get<EbotApiResponse<Camera[]>>(
      `/cameras${params}`
    );
    return { data: response.data.data || [] };
  },

  async get(id: number): Promise<{ data: Camera }> {
    const response = await apiClient.get<EbotApiResponse<Camera>>(
      `/cameras/${id}`
    );
    return { data: response.data.data };
  },

  async create(data: CreateCameraData): Promise<{ data: Camera }> {
    const response = await apiClient.post<EbotApiResponse<Camera>>(
      '/cameras',
      data
    );
    return { data: response.data.data };
  },

  async update(id: number, data: UpdateCameraData): Promise<{ data: Camera }> {
    const response = await apiClient.put<EbotApiResponse<Camera>>(
      `/cameras/${id}`,
      data
    );
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/cameras/${id}`);
  },
};

export default camerasApi;
