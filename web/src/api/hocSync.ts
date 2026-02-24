import apiClient from './client';

// eBot API Response format
interface EbotApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    requestId: string;
    timestamp: string;
    duration: number;
    version: string;
  };
}

// ─── Types ──────────────────────────────────────────────────

export interface SyncResult {
  syncType: string;
  status: 'success' | 'failed';
  recordsFetched: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
  recordsFailed: number;
  recordsDeleted: number;
  durationMs: number;
  errors: string[];
}

export interface SyncLog {
  id: number;
  hotelId: number | null;
  syncType: string;
  status: string;
  recordsFetched: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
  recordsFailed: number;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
  triggeredBy: string;
}

export interface HotelUser {
  hotel_id: number;
  hotel_name: string;
  user_id: number;
  user_uid: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: string;
  permissions: string[];
  is_primary: boolean;
  assigned_by: string | null;
}

export interface ChannelInfo {
  channel_id: string;
  channel_platform: string;
  channel_name: string;
  channel_uid: string;
  status: string;
  is_active: boolean;
  webhook_url: string | null;
  hotel_id: number | null;
  hotel_name: string | null;
  config: any;
  priority: number;
  linked_by: number | null;
}

export interface SyncStatus {
  connected: boolean;
  lastSync: string | null;
  syncInProgress: boolean;
  currentSyncType: string | null;
  stats: Record<string, { count: number; lastSync: string | null; status: string }>;
  health: {
    status: string;
    consecutiveFailures: Record<string, number>;
    lastFailureTime: Record<string, string | null>;
  };
}

export interface OaLookup {
  oaId: string;
  oaName: string;
  platform: string;
  isActive: boolean;
  hotelsCount: number;
  defaultHotel: any;
  hotels: any[];
}

export interface ConnectionTest {
  success: boolean;
  responseTime: number;
}

// ─── API ────────────────────────────────────────────────────

export const hocSyncApi = {
  /** 1. Trigger hotel users sync */
  async syncHotelUsers(hotelId?: number): Promise<{ success: boolean; message: string; data: SyncResult }> {
    const params = hotelId ? `?hotelId=${hotelId}` : '';
    const response = await apiClient.post<EbotApiResponse<{ success: boolean; message: string; data: SyncResult }>>(
      `/hoc-sync/hotel-users/sync${params}`,
    );
    return response.data.data;
  },

  /** 2. Preview hotel users */
  async getHotelUsers(hotelId?: number, modifiedSince?: string): Promise<{ users: HotelUser[]; total: number }> {
    const params = new URLSearchParams();
    if (hotelId) params.append('hotelId', String(hotelId));
    if (modifiedSince) params.append('modifiedSince', modifiedSince);
    const response = await apiClient.get<EbotApiResponse<{ users: HotelUser[]; total: number }>>(
      `/hoc-sync/hotel-users?${params}`,
    );
    return response.data.data;
  },

  /** 3. Trigger channels sync */
  async syncChannels(hotelId?: number): Promise<{ success: boolean; message: string; data: SyncResult }> {
    const params = hotelId ? `?hotelId=${hotelId}` : '';
    const response = await apiClient.post<EbotApiResponse<{ success: boolean; message: string; data: SyncResult }>>(
      `/hoc-sync/channels/sync${params}`,
    );
    return response.data.data;
  },

  /** 4. Preview channels */
  async getChannels(hotelId?: number): Promise<{ channels: ChannelInfo[]; total: number }> {
    const params = hotelId ? `?hotelId=${hotelId}` : '';
    const response = await apiClient.get<EbotApiResponse<{ channels: ChannelInfo[]; total: number }>>(
      `/hoc-sync/channels${params}`,
    );
    return response.data.data;
  },

  /** 5. OA lookup */
  async lookupOa(oaId: string): Promise<OaLookup> {
    const response = await apiClient.get<EbotApiResponse<OaLookup>>(
      `/hoc-sync/proxy/oa/${oaId}/hotels`,
    );
    return response.data.data;
  },

  /** 6. Sync status */
  async getStatus(): Promise<SyncStatus> {
    const response = await apiClient.get<EbotApiResponse<SyncStatus>>('/hoc-sync/status');
    return response.data.data;
  },

  /** 7. Sync logs */
  async getLogs(params?: {
    hotelId?: number;
    syncType?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ logs: SyncLog[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.hotelId) query.append('hotelId', String(params.hotelId));
    if (params?.syncType) query.append('syncType', params.syncType);
    if (params?.status) query.append('status', params.status);
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.offset) query.append('offset', String(params.offset));
    const response = await apiClient.get<EbotApiResponse<{ logs: SyncLog[]; total: number }>>(
      `/hoc-sync/logs?${query}`,
    );
    return response.data.data;
  },

  /** 8. Test connection */
  async testConnection(): Promise<ConnectionTest> {
    const response = await apiClient.get<EbotApiResponse<ConnectionTest>>('/hoc-sync/test');
    return response.data.data;
  },
};
