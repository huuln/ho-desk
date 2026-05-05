import apiClient from './client';

/**
 * OA Channels API Client
 *
 * Manages OA (Official Account) Channels and Hotel mappings.
 * Supports platforms: zalo, facebook, telegram, whatsapp, line, webchat
 */

// Types
export type OaPlatform = 'zalo' | 'facebook' | 'telegram' | 'whatsapp' | 'line' | 'webchat';

export interface OaChannel {
  id: number;
  oaId: string;
  oaName: string;
  platform: OaPlatform;
  isActive: boolean;
  hotelsCount: number;
  lastSyncedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface OaChannelDetail extends OaChannel {
  hotels: OaChannelHotel[];
  configJson: Record<string, unknown> | null;
}

export interface OaChannelHotel {
  hotelId: number;
  hotelName: string;
  hotelCode: string;
  city: string | null;
  status: string;
  isDefault: boolean;
  displayOrder: number;
  hotelAlias: string | null;
}

export interface HotelOaChannel {
  oaChannelId: number;
  oaId: string;
  oaName: string;
  platform: OaPlatform;
  isDefault: boolean;
  displayOrder: number;
  hotelAlias: string | null;
  isActive: boolean;
}

export interface OaChannelFilters {
  page?: number;
  limit?: number;
  search?: string;
  oaId?: string;
  oaName?: string;
  platform?: OaPlatform;
  isActive?: boolean;
  sortBy?: 'id' | 'oaId' | 'oaName' | 'platform' | 'isActive' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface CreateOaChannelData {
  oaId: string;
  oaName: string;
  platform: OaPlatform;
  isActive?: boolean;
  configJson?: Record<string, unknown>;
}

export interface UpdateOaChannelData {
  oaName?: string;
  platform?: OaPlatform;
  isActive?: boolean;
  configJson?: Record<string, unknown>;
}

export interface AttachHotelData {
  hotelId: number;
  isDefault?: boolean;
  displayOrder?: number;
  hotelAlias?: string;
}

export interface UpdateHotelMappingData {
  isDefault?: boolean;
  displayOrder?: number;
  hotelAlias?: string;
  isActive?: boolean;
}

// eBot API Response format
interface EbotApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    requestId: string;
    timestamp: string;
    duration?: number;
    version?: string;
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

/**
 * OA Channels API
 */
export const oaChannelsApi = {
  // ============================================
  // OA CHANNEL CRUD
  // ============================================

  /**
   * List all OA channels with pagination and filters
   */
  async list(filters: OaChannelFilters = {}): Promise<PaginatedResult<OaChannel>> {
    const params = new URLSearchParams();

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.oaId) params.append('oaId', filters.oaId);
    if (filters.oaName) params.append('oaName', filters.oaName);
    if (filters.platform) params.append('platform', filters.platform);
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<OaChannel[]> | PaginatedResult<OaChannel>['data']>(
      `/admin/oa/channels?${params}`
    );

    // Handle both formats: direct data or wrapped in data object
    if ('items' in response.data) {
      return { data: response.data as PaginatedResult<OaChannel>['data'] };
    }

    // eBot format with pagination
    const ebotResponse = response.data as EbotApiResponse<OaChannel[]>;
    return {
      data: {
        items: ebotResponse.data || [],
        total: ebotResponse.pagination?.totalItems || 0,
        page: ebotResponse.pagination?.page || 1,
        limit: ebotResponse.pagination?.limit || 20,
        totalPages: ebotResponse.pagination?.totalPages || 1,
      },
    };
  },

  /**
   * Get OA channel detail with hotels list
   */
  async get(id: number): Promise<{ data: OaChannelDetail }> {
    const response = await apiClient.get<EbotApiResponse<OaChannelDetail>>(`/admin/oa/channels/${id}`);
    return { data: response.data.data };
  },

  /**
   * Create new OA channel
   */
  async create(data: CreateOaChannelData): Promise<{ data: OaChannelDetail }> {
    const response = await apiClient.post<EbotApiResponse<OaChannelDetail>>('/admin/oa/channels', { data });
    return { data: response.data.data };
  },

  /**
   * Update OA channel
   */
  async update(id: number, data: UpdateOaChannelData): Promise<{ data: OaChannelDetail }> {
    const response = await apiClient.put<EbotApiResponse<OaChannelDetail>>(`/admin/oa/channels/${id}`, { data });
    return { data: response.data.data };
  },

  /**
   * Toggle OA channel status (enable/disable)
   */
  async toggleStatus(id: number, isActive: boolean): Promise<{ data: OaChannelDetail }> {
    const response = await apiClient.patch<EbotApiResponse<OaChannelDetail>>(
      `/admin/oa/channels/${id}/status`,
      { isActive }
    );
    return { data: response.data.data };
  },

  /**
   * Delete OA channel
   */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/admin/oa/channels/${id}`);
  },

  // ============================================
  // HOTEL MAPPING OPERATIONS
  // ============================================

  /**
   * Get all hotels for an OA channel
   */
  async getHotels(oaId: number): Promise<{ data: OaChannelHotel[] }> {
    const response = await apiClient.get<EbotApiResponse<OaChannelHotel[]>>(
      `/admin/oa/channels/${oaId}/hotels`
    );
    return { data: response.data.data || [] };
  },

  /**
   * Attach hotel to OA channel
   */
  async attachHotel(oaId: number, data: AttachHotelData): Promise<{ data: OaChannelHotel }> {
    const response = await apiClient.post<EbotApiResponse<OaChannelHotel>>(
      `/admin/oa/channels/${oaId}/hotels`,
      { data }
    );
    return { data: response.data.data };
  },

  /**
   * Update hotel mapping settings
   */
  async updateHotelMapping(
    oaId: number,
    hotelId: number,
    data: UpdateHotelMappingData
  ): Promise<{ data: OaChannelHotel }> {
    const response = await apiClient.patch<EbotApiResponse<OaChannelHotel>>(
      `/admin/oa/channels/${oaId}/hotels/${hotelId}`,
      data
    );
    return { data: response.data.data };
  },

  /**
   * Set hotel as default for OA channel
   */
  async setDefaultHotel(oaId: number, hotelId: number): Promise<{ data: OaChannelHotel }> {
    const response = await apiClient.patch<EbotApiResponse<OaChannelHotel>>(
      `/admin/oa/channels/${oaId}/hotels/${hotelId}/primary`,
      {}
    );
    return { data: response.data.data };
  },

  /**
   * Detach hotel from OA channel
   */
  async detachHotel(oaId: number, hotelId: number): Promise<void> {
    await apiClient.delete(`/admin/oa/channels/${oaId}/hotels/${hotelId}`);
  },

  /**
   * Get all OA channels for a hotel
   */
  async getOasByHotel(hotelId: number): Promise<{ data: HotelOaChannel[] }> {
    const response = await apiClient.get<EbotApiResponse<HotelOaChannel[]>>(
      `/admin/oa/hotels/${hotelId}/channels`
    );
    return { data: response.data.data || [] };
  },
};

export default oaChannelsApi;
