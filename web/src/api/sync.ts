import axios from 'axios';

// Sync API runs on a separate server
const SYNC_API_BASE_URL = import.meta.env.VITE_SYNC_API_URL || 'http://172.16.10.16:8000/api/v1';

// Create separate axios instance for Sync API
const syncClient = axios.create({
  baseURL: SYNC_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Add auth token to sync requests
syncClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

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

// Sync Response types
export interface SyncResult {
  success: boolean;
  synced?: number;
  updated?: number;
  errors?: string[];
  // Alternative field names from different sync endpoints
  new_rooms?: number;
  updated_rooms?: number;
  new_room_types?: number;
  updated_room_types?: number;
  hotel_id?: number;
  hotel_name?: string;
  errors_count?: number;
}

export interface RoomRatesSyncResult {
  success: boolean;
  hotel_id?: number;
  days_synced?: number;
  rates_count?: number;
}

export interface BookingsSyncResult {
  success: boolean;
  source: string;
  hotel_id: number;
  synced_at: string;
  summary: {
    total_received: number;
    inserted: number;
    updated: number;
    skipped?: number;
  };
}

export interface CustomersSyncResult {
  success: boolean;
  source: string;
  hotel_id: number;
  synced_at: string;
  summary: {
    total_received: number;
    inserted: number;
    updated: number;
  };
}

export interface SyncAllResult {
  success: boolean;
  source: string;
  hotel_id: number;
  synced_at: string;
  duration_ms: number;
  results: {
    bookings: { inserted: number; updated: number };
    customers: { inserted: number; updated: number };
  };
}

export interface SyncStatus {
  success: boolean;
  hotel_id: number;
  stats: {
    bookings: {
      count: number;
      last_updated_at: string | null;
    };
    customers: {
      count: number;
      last_updated_at: string | null;
    };
  };
}

// Sync Input types
export interface BookingsSyncInput {
  hotel_id: number;
  from_date?: string;
  to_date?: string;
  booking_status?: string[];
  booking_reference?: string;
  limit?: number;
  offset?: number;
}

export interface CustomersSyncInput {
  hotel_id: number;
  search_term?: string;
  email?: string;
  phone?: string;
  limit?: number;
  offset?: number;
}

export interface SyncAllInput {
  hotel_id: number;
  from_date?: string;
  to_date?: string;
  limit?: number;
}

export const syncApi = {
  // ========== ROOT ONLY APIs ==========

  /**
   * Sync all hotels from all PMS (ROOT ONLY)
   */
  async syncAllHotels(): Promise<SyncResult> {
    const response = await syncClient.post<EbotApiResponse<SyncResult>>('/hotels/sync');
    return response.data.data;
  },

  /**
   * Sync room rates for all hotels (ROOT ONLY)
   */
  async syncAllRoomRates(daysAhead: number = 30): Promise<RoomRatesSyncResult> {
    const response = await syncClient.post<EbotApiResponse<RoomRatesSyncResult>>('/sync-room-rates/all', {
      days_ahead: daysAhead,
    });
    return response.data.data;
  },

  /**
   * Sync all data (bookings + customers) for a hotel (ROOT ONLY for all hotels)
   */
  async syncAll(input: SyncAllInput): Promise<SyncAllResult> {
    const response = await syncClient.post<EbotApiResponse<SyncAllResult>>('/sync/all', input);
    return response.data.data;
  },

  // ========== Hotel-specific APIs ==========

  /**
   * Sync room types for a specific hotel
   */
  async syncRoomTypes(hotelId: number): Promise<SyncResult> {
    const response = await syncClient.post<EbotApiResponse<SyncResult>>(`/hotels/${hotelId}/room-types/sync`);
    return response.data.data;
  },

  /**
   * Sync rooms (physical) for a specific hotel
   */
  async syncRooms(hotelId: number): Promise<SyncResult> {
    const response = await syncClient.post<EbotApiResponse<SyncResult>>(`/hotels/${hotelId}/rooms/sync`);
    return response.data.data;
  },

  /**
   * Sync services for a specific hotel
   */
  async syncServices(hotelId: number): Promise<SyncResult> {
    const response = await syncClient.post<EbotApiResponse<SyncResult>>(`/hotels/${hotelId}/services/sync`);
    return response.data.data;
  },

  /**
   * Sync room rates for a specific hotel
   */
  async syncRoomRates(hotelId: number, daysAhead: number = 30): Promise<RoomRatesSyncResult> {
    const response = await syncClient.post<EbotApiResponse<RoomRatesSyncResult>>(`/sync-room-rates/${hotelId}`, {
      days_ahead: daysAhead,
    });
    return response.data.data;
  },

  /**
   * Sync bookings from PMS
   */
  async syncBookings(input: BookingsSyncInput): Promise<BookingsSyncResult> {
    const response = await syncClient.post<EbotApiResponse<BookingsSyncResult>>('/sync/bookings', input);
    return response.data.data;
  },

  /**
   * Sync customers from PMS
   */
  async syncCustomers(input: CustomersSyncInput): Promise<CustomersSyncResult> {
    const response = await syncClient.post<EbotApiResponse<CustomersSyncResult>>('/sync/customers', input);
    return response.data.data;
  },

  /**
   * Get sync status for a hotel
   */
  async getSyncStatus(hotelId: number): Promise<SyncStatus> {
    const response = await syncClient.get<EbotApiResponse<SyncStatus>>(`/sync/status?hotel_id=${hotelId}`);
    return response.data.data;
  },
};
