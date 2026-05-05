import apiClient from './client';

export interface GuestMovement {
  id: number;
  hotel_id: number;
  camera_id: number | null;
  camera_uuid: string;
  camera_name: string;
  hawkwise_person_id: number;
  person_name: string;
  booking_reference: string | null;
  ebot_customer_id: number | null;
  event_type: string;
  confident_score: number;
  object_group_ids: number[] | null;
  direction: 'IN' | 'OUT' | 'BOTH';
  snapshot_url: string | null;
  crop_url: string | null;
  occurred_at: string;
  created_at: string;
}

export interface GuestMovementQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  hotelId?: number;
  bookingReference?: string;
  personName?: string;
  cameraUuid?: string;
  direction?: 'IN' | 'OUT' | 'BOTH';
  fromDate?: string;
  toDate?: string;
}

export interface GuestMovementStats {
  total_movements: number;
  in_count: number;
  out_count: number;
  both_count: number;
  unique_persons: number;
  by_camera: { camera_uuid: string; camera_name: string; count: number }[];
  by_event_type: { event_type: string; count: number }[];
}

interface EbotApiResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const guestMovementsApi = {
  async list(query: GuestMovementQuery = {}): Promise<{ data: PaginatedData<GuestMovement> }> {
    const params = new URLSearchParams();
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);
    if (query.hotelId) params.append('hotelId', String(query.hotelId));
    if (query.bookingReference) params.append('bookingReference', query.bookingReference);
    if (query.personName) params.append('personName', query.personName);
    if (query.cameraUuid) params.append('cameraUuid', query.cameraUuid);
    if (query.direction) params.append('direction', query.direction);
    if (query.fromDate) params.append('fromDate', query.fromDate);
    if (query.toDate) params.append('toDate', query.toDate);

    const response = await apiClient.get<EbotApiResponse<PaginatedData<GuestMovement>>>(
      `/guest-movements?${params}`,
    );
    return { data: response.data.data };
  },

  async getPresence(hotelId: number): Promise<{ data: GuestMovement[]; count: number }> {
    const response = await apiClient.get<EbotApiResponse<GuestMovement[]> & { count: number }>(
      `/guest-movements/presence?hotelId=${hotelId}`,
    );
    return { data: response.data.data || [], count: (response.data as any).count || 0 };
  },

  async getStats(hotelId: number, fromDate?: string, toDate?: string): Promise<{ data: GuestMovementStats }> {
    const params = new URLSearchParams();
    params.append('hotelId', String(hotelId));
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);

    const response = await apiClient.get<EbotApiResponse<GuestMovementStats>>(
      `/guest-movements/stats?${params}`,
    );
    return { data: response.data.data };
  },
};

export default guestMovementsApi;
