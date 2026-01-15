import apiClient from './client';
import { Room, RoomType, RoomTypeImage } from '../types';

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

export interface RoomFilters {
  page?: number;
  limit?: number;
  search?: string;
  roomNumber?: string;
  floor?: string;
  ebotRoomTypeId?: number;
  status?: string;
  hotelId?: number; // Primary field - used by RoomsPage
  hotel_id?: number; // Alias for compatibility
  ebot_hotel_id?: number; // Alias for compatibility
  sort?: string;
}

export interface RoomTypeFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  hotel_id?: number;
  ebot_hotel_id?: number;
  sort?: string;
}

// Room Availability types (API v1.8.0)
export interface RoomAvailabilityBooking {
  id: number;
  bookingReference: string;
  checkInDate: string;
  checkOutDate: string;
  bookingStatus: string;
  customerName: string;
  numAdults: number;
  numChildren: number;
}

export interface RoomAvailabilityRoom {
  id: number;
  roomNumber: string;
  roomName: string | null;
  floor: number | null;
  building: string | null;
  roomTypeId: number;
  roomTypeName: string;
  roomTypeCode: string;
  status: string;
}

export interface RoomAvailabilityItem {
  room: RoomAvailabilityRoom;
  bookings: RoomAvailabilityBooking[];
  isAvailable: boolean;
}

export interface RoomAvailabilityResponse {
  startDate: string;
  endDate: string;
  ebotHotelId: number;
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  rooms: RoomAvailabilityItem[];
}

export const roomsApi = {
  async list(filters: RoomFilters = {}): Promise<PaginatedResult<Room>> {
    // CRITICAL: Determine hotel ID from any of the alias fields
    const hotelId = filters.hotelId || filters.hotel_id || filters.ebot_hotel_id;

    // SECURITY: If no hotel selected, return empty result (no global room list allowed)
    if (!hotelId) {
      console.warn('[roomsApi.list] No hotel selected - returning empty result');
      return {
        data: {
          items: [],
          total: 0,
          page: 1,
          limit: 20,
          totalPages: 0,
        },
      };
    }

    const params = new URLSearchParams();
    // ALWAYS include hotel filter - this is mandatory
    params.append('ebotHotelId', String(hotelId));

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    // eBot API uses camelCase for query params
    if (filters.search) params.append('roomNumberLike', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.ebotRoomTypeId) params.append('ebotRoomTypeId', String(filters.ebotRoomTypeId));
    if (filters.sort) params.append('sort', filters.sort);

    const response = await apiClient.get<EbotApiResponse<Room[]>>(`/rooms?${params}`);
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

  async get(id: number): Promise<{ data: Room }> {
    const response = await apiClient.get<EbotApiResponse<Room>>(`/rooms/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<Room>): Promise<{ data: Room }> {
    const response = await apiClient.post<EbotApiResponse<Room>>('/rooms', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<Room>): Promise<{ data: Room }> {
    const response = await apiClient.put<EbotApiResponse<Room>>(`/rooms/${id}`, { data });
    return { data: response.data.data };
  },

  async updateStatus(id: number, status: string): Promise<{ data: Room }> {
    const response = await apiClient.patch<EbotApiResponse<Room>>(`/rooms/${id}/status`, { status });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/rooms/${id}`);
  },

  /**
   * Get room availability for a date range (API v1.8.0)
   * Returns list of rooms with their bookings in the specified period
   */
  async getAvailability(params: {
    startDate: string;  // YYYY-MM-DD
    endDate: string;    // YYYY-MM-DD
    ebotHotelId: number;
    ebotRoomTypeId?: number;
  }): Promise<{ data: RoomAvailabilityResponse }> {
    const queryParams = new URLSearchParams();
    queryParams.append('startDate', params.startDate);
    queryParams.append('endDate', params.endDate);
    queryParams.append('ebotHotelId', String(params.ebotHotelId));
    if (params.ebotRoomTypeId) {
      queryParams.append('ebotRoomTypeId', String(params.ebotRoomTypeId));
    }

    const response = await apiClient.get<EbotApiResponse<RoomAvailabilityResponse>>(
      `/rooms/availability?${queryParams}`
    );
    return { data: response.data.data };
  },
};

export const roomTypesApi = {
  async list(filters: RoomTypeFilters = {}): Promise<PaginatedResult<RoomType>> {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    // eBot API uses camelCase for query params
    if (filters.search) params.append('roomTypeNameLike', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.hotel_id) params.append('ebotHotelId', String(filters.hotel_id));
    if (filters.ebot_hotel_id) params.append('ebotHotelId', String(filters.ebot_hotel_id));
    if (filters.sort) params.append('sort', filters.sort);

    const response = await apiClient.get<EbotApiResponse<RoomType[]>>(`/room-types?${params}`);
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

  async get(id: number): Promise<{ data: RoomType }> {
    const response = await apiClient.get<EbotApiResponse<RoomType>>(`/room-types/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<RoomType>): Promise<{ data: RoomType }> {
    const response = await apiClient.post<EbotApiResponse<RoomType>>('/room-types', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<RoomType>): Promise<{ data: RoomType }> {
    const response = await apiClient.put<EbotApiResponse<RoomType>>(`/room-types/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/room-types/${id}`);
  },

  // ============================================
  // ROOM TYPE IMAGES
  // ============================================

  /**
   * Get all images for a room type
   */
  async getImages(roomTypeId: number): Promise<{ data: RoomTypeImage[] }> {
    const response = await apiClient.get<EbotApiResponse<RoomTypeImage[]>>(
      `/room-types/${roomTypeId}/images`
    );
    return { data: response.data.data || [] };
  },

  /**
   * Get single image
   */
  async getImage(roomTypeId: number, imageId: number): Promise<{ data: RoomTypeImage }> {
    const response = await apiClient.get<EbotApiResponse<RoomTypeImage>>(
      `/room-types/${roomTypeId}/images/${imageId}`
    );
    return { data: response.data.data };
  },

  /**
   * Add image to room type
   */
  async addImage(
    roomTypeId: number,
    data: { url: string; title?: string; isPrimary?: boolean; sortOrder?: number }
  ): Promise<{ data: RoomTypeImage }> {
    const response = await apiClient.post<EbotApiResponse<RoomTypeImage>>(
      `/room-types/${roomTypeId}/images`,
      { data }
    );
    return { data: response.data.data };
  },

  /**
   * Add multiple images at once
   */
  async addImagesBulk(
    roomTypeId: number,
    images: Array<{ url: string; title?: string; isPrimary?: boolean }>
  ): Promise<{ data: RoomTypeImage[] }> {
    const response = await apiClient.post<EbotApiResponse<RoomTypeImage[]>>(
      `/room-types/${roomTypeId}/images/bulk`,
      { data: { images } }
    );
    return { data: response.data.data };
  },

  /**
   * Update image
   */
  async updateImage(
    roomTypeId: number,
    imageId: number,
    data: { title?: string; isPrimary?: boolean; sortOrder?: number }
  ): Promise<{ data: RoomTypeImage }> {
    const response = await apiClient.put<EbotApiResponse<RoomTypeImage>>(
      `/room-types/${roomTypeId}/images/${imageId}`,
      { data }
    );
    return { data: response.data.data };
  },

  /**
   * Set image as primary
   */
  async setPrimaryImage(roomTypeId: number, imageId: number): Promise<{ data: RoomTypeImage }> {
    const response = await apiClient.patch<EbotApiResponse<RoomTypeImage>>(
      `/room-types/${roomTypeId}/images/${imageId}/primary`
    );
    return { data: response.data.data };
  },

  /**
   * Reorder images
   */
  async reorderImages(
    roomTypeId: number,
    images: Array<{ id: number; sortOrder: number }>
  ): Promise<{ data: RoomTypeImage[] }> {
    const response = await apiClient.put<EbotApiResponse<RoomTypeImage[]>>(
      `/room-types/${roomTypeId}/images/reorder`,
      { data: { images } }
    );
    return { data: response.data.data };
  },

  /**
   * Delete image
   */
  async deleteImage(roomTypeId: number, imageId: number): Promise<void> {
    await apiClient.delete(`/room-types/${roomTypeId}/images/${imageId}`);
  },

  /**
   * Delete all images for a room type
   */
  async deleteAllImages(roomTypeId: number): Promise<{ deletedCount: number }> {
    const response = await apiClient.delete<EbotApiResponse<{ deletedCount: number }>>(
      `/room-types/${roomTypeId}/images`
    );
    return response.data.data;
  },
};
