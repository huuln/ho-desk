import apiClient from './client';

// eBot API Response format (with pagination)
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

// Room Rate types
export interface RoomRate {
  id: string;
  ebotHotelId: string;
  ebotRoomTypeId: string;
  date: string; // YYYY-MM-DD
  rate: number;
  availableRooms: number;
  sourcePms: string | null;
  syncedAt: string | null;
  createdAt: string;
  updatedAt: string;
  roomType?: {
    id: string;
    roomTypeCode: string;
    roomTypeName: string;
  };
}

export interface RoomRateFilters {
  ebotHotelId: number;
  ebotRoomTypeId?: number;
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string; // YYYY-MM-DD
  page?: number;
  limit?: number;
}

export interface CreateRoomRateData {
  ebotHotelId: number;
  ebotRoomTypeId: number;
  date: string; // YYYY-MM-DD
  rate: number;
  availableRooms?: number;
  sourcePms?: string;
}

export interface BulkRateItem {
  date: string; // YYYY-MM-DD
  rate: number;
  availableRooms?: number;
}

export interface BulkUpsertData {
  ebotHotelId: number;
  ebotRoomTypeId: number;
  rates: BulkRateItem[];
  sourcePms?: string;
}

export interface BulkUpsertResponse {
  created: number;
  updated: number;
  errors: Array<{
    date: string;
    error: string;
  }>;
}

export interface UpdateRoomRateData {
  rate?: number;
  availableRooms?: number;
  sourcePms?: string;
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

export const roomRatesApi = {
  /**
   * Get list of room rates with filters
   */
  async list(filters: RoomRateFilters): Promise<PaginatedResult<RoomRate>> {
    const params = new URLSearchParams();
    params.append('ebotHotelId', String(filters.ebotHotelId));
    if (filters.ebotRoomTypeId) params.append('ebotRoomTypeId', String(filters.ebotRoomTypeId));
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response = await apiClient.get<EbotApiResponse<RoomRate[]>>(`/room-rates?${params}`);
    return {
      data: {
        items: response.data.data || [],
        total: response.data.pagination?.totalItems || 0,
        page: response.data.pagination?.page || 1,
        limit: response.data.pagination?.limit || 100,
        totalPages: response.data.pagination?.totalPages || 1,
      },
    };
  },

  /**
   * Get single room rate by ID
   */
  async get(id: number | string): Promise<{ data: RoomRate }> {
    const response = await apiClient.get<EbotApiResponse<RoomRate>>(`/room-rates/${id}`);
    return { data: response.data.data };
  },

  /**
   * Create single room rate
   */
  async create(data: CreateRoomRateData): Promise<{ data: RoomRate }> {
    const response = await apiClient.post<EbotApiResponse<RoomRate>>('/room-rates', { data });
    return { data: response.data.data };
  },

  /**
   * Bulk upsert room rates (create or update multiple dates)
   */
  async bulkUpsert(data: BulkUpsertData): Promise<{ data: BulkUpsertResponse }> {
    const response = await apiClient.post<EbotApiResponse<BulkUpsertResponse>>('/room-rates/bulk', { data });
    return { data: response.data.data };
  },

  /**
   * Update room rate by ID
   */
  async update(id: number | string, data: UpdateRoomRateData): Promise<{ data: RoomRate }> {
    const response = await apiClient.put<EbotApiResponse<RoomRate>>(`/room-rates/${id}`, { data });
    return { data: response.data.data };
  },

  /**
   * Delete room rate by ID
   */
  async delete(id: number | string): Promise<void> {
    await apiClient.delete(`/room-rates/${id}`);
  },
};
