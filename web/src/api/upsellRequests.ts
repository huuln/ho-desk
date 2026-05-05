import apiClient from './client';

export interface UpsellRoomType {
  id: number;
  roomTypeCode: string;
  roomTypeName: string;
  basePrice: string | null;
}

export interface UpsellCustomer {
  id: number;
  firstname: string;
  lastname: string;
  phone: string | null;
  email: string | null;
}

export interface UpsellBooking {
  id: number;
  bookingReference: string;
  bookingStatus: string;
  checkInDate: string;
  checkOutDate: string;
}

export interface UpsellRequest {
  id: number;
  ebotHotelId: number;
  ebotBookingId: number;
  ebotCustomerId: number;
  currentRoomTypeId: number;
  targetRoomTypeId: number;
  currentPricePerNight: string;
  targetPricePerNight: string;
  priceDifference: string;
  totalExtraCost: string;
  remainingNights: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string;
  approvedByUserId: number | null;
  approvedByName: string | null;
  approvedAt: string | null;
  rejectedReason: string | null;
  notes: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  currentRoomType: UpsellRoomType | null;
  targetRoomType: UpsellRoomType | null;
  customer: UpsellCustomer | null;
  booking: UpsellBooking | null;
}

export interface UpsellRequestQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  ebotHotelId?: number;
  status?: string;
  bookingReference?: string;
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

export const upsellRequestsApi = {
  async list(query: UpsellRequestQuery = {}): Promise<{ data: PaginatedData<UpsellRequest> }> {
    const params = new URLSearchParams();
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);
    if (query.ebotHotelId) params.append('ebotHotelId', String(query.ebotHotelId));
    if (query.status) params.append('status', query.status);
    if (query.bookingReference) params.append('bookingReference', query.bookingReference);

    const response = await apiClient.get<EbotApiResponse<PaginatedData<UpsellRequest>>>(
      `/upsell-requests?${params}`,
    );
    return { data: response.data.data };
  },

  async get(id: number): Promise<{ data: UpsellRequest }> {
    const response = await apiClient.get<EbotApiResponse<UpsellRequest>>(
      `/upsell-requests/${id}`,
    );
    return { data: response.data.data };
  },

  async approve(id: number, payload: { assignRoomId?: number; notes?: string } = {}): Promise<{ data: UpsellRequest }> {
    const response = await apiClient.patch<EbotApiResponse<UpsellRequest>>(
      `/upsell-requests/${id}/approve`,
      payload,
    );
    return { data: response.data.data };
  },

  async reject(id: number, payload: { reason: string }): Promise<{ data: UpsellRequest }> {
    const response = await apiClient.patch<EbotApiResponse<UpsellRequest>>(
      `/upsell-requests/${id}/reject`,
      payload,
    );
    return { data: response.data.data };
  },
};

export default upsellRequestsApi;
