import apiClient from './client';
import { Booking, BookingService, BookingServicesSummary, BookingRoom, BookingRoomsSummary, BookingPayment, BookingPaymentsSummary } from '../types';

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

export interface BookingFilters {
  page?: number;
  limit?: number;
  search?: string;
  bookingReference?: string;
  ebotHotelId?: number;
  ebotCustomerId?: number;
  bookingStatus?: string;
  paymentStatus?: string;
  channelSource?: string;
  checkInDateFrom?: string;
  checkInDateTo?: string;
  checkOutDateFrom?: string;
  checkOutDateTo?: string;
  syncStatus?: 'synced' | 'pending_check' | 'deleted_on_pms' | 'null';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  hotelId?: number; // Alias - will be mapped to ebotHotelId
}

export interface CancelPayload {
  data: {
    cancellationReason: string;
    cancelledBy?: string;
    refundAmount?: string;
  };
}

export interface AssignedRoom {
  roomNumber: string;
  roomType?: string;
}

export interface CheckInPayload {
  data?: {
    actualCheckIn?: string;
    checkedInBy?: string;
    assignedRooms?: AssignedRoom[];
  };
}

export interface CheckOutPayload {
  data?: {
    actualCheckOut?: string;
    checkedOutBy?: string;
  };
}

export interface PaymentCompletedPayload {
  data: {
    paymentAmount: number;
    paymentID?: string;
    paymentType?: 'deposit' | 'final' | 'refund' | 'payment';
    paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'CREDIT_CARD' | 'VNPAY' | 'MOMO';
    paymentStatus?: 'completed' | 'pending' | 'failed';
    currency?: string;
    transactionID?: string;
    paymentGateway?: string;
    paymentDate?: string;
    notes?: string;
    billSummary?: {
      totalAmount?: number;
      totalPaid?: number;
      totalRemaining?: number;
    };
  };
}

// Service management payloads
export interface AddBookingServicePayload {
  service_id: number | string;
  quantity: number;
  service_date?: string;
  notes?: string;
}

export interface UpdateBookingServicePayload {
  quantity?: number;
  service_date?: string;
  notes?: string;
}

export const bookingsApi = {
  async list(filters: BookingFilters = {}): Promise<PaginatedResult<Booking>> {
    const params = new URLSearchParams();

    // Map hotelId to ebotHotelId (eBot uses ebotHotelId)
    const hotelId = filters.ebotHotelId || filters.hotelId;
    if (hotelId) {
      params.append('ebotHotelId', String(hotelId));
    }

    // Pagination params
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    // Filter params - use eBot camelCase params
    if (filters.search) params.append('search', filters.search);
    if (filters.bookingReference) params.append('bookingReference', filters.bookingReference);
    if (filters.ebotCustomerId) params.append('ebotCustomerId', String(filters.ebotCustomerId));
    if (filters.bookingStatus) params.append('bookingStatus', filters.bookingStatus);
    if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
    if (filters.channelSource) params.append('channelSource', filters.channelSource);
    if (filters.checkInDateFrom) params.append('checkInDateFrom', filters.checkInDateFrom);
    if (filters.checkInDateTo) params.append('checkInDateTo', filters.checkInDateTo);
    if (filters.checkOutDateFrom) params.append('checkOutDateFrom', filters.checkOutDateFrom);
    if (filters.checkOutDateTo) params.append('checkOutDateTo', filters.checkOutDateTo);
    if (filters.syncStatus) params.append('syncStatus', filters.syncStatus);

    // Sort params
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    // Call eBot API directly (not Laravel BFF)
    const response = await apiClient.get<EbotApiResponse<Booking[]>>(`/bookings?${params}`);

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

  async get(id: number): Promise<{ data: Booking }> {
    const response = await apiClient.get<EbotApiResponse<Booking>>(`/bookings/${id}`);
    return { data: response.data.data };
  },

  async cancel(id: number, payload: CancelPayload): Promise<{ data: Booking }> {
    const response = await apiClient.post<EbotApiResponse<Booking>>(`/bookings/${id}/cancel`, payload);
    return { data: response.data.data };
  },

  async checkIn(id: number, payload: CheckInPayload = {}): Promise<{ data: Booking }> {
    const response = await apiClient.post<EbotApiResponse<Booking>>(`/bookings/${id}/check-in`, payload);
    return { data: response.data.data };
  },

  async checkOut(id: number, payload: CheckOutPayload = {}): Promise<{ data: Booking }> {
    const response = await apiClient.post<EbotApiResponse<Booking>>(`/bookings/${id}/check-out`, payload);
    return { data: response.data.data };
  },

  async paymentCompleted(id: number, payload: PaymentCompletedPayload = {}): Promise<{ data: Booking }> {
    const response = await apiClient.post<EbotApiResponse<Booking>>(`/bookings/${id}/payment-completed`, payload);
    return { data: response.data.data };
  },

  async getServices(bookingId: number): Promise<{ data: BookingService[] }> {
    const response = await apiClient.get<EbotApiResponse<BookingService[]>>(`/bookings/${bookingId}/services`);
    return { data: response.data.data || [] };
  },

  async getServicesSummary(bookingId: number): Promise<{ data: BookingServicesSummary }> {
    const response = await apiClient.get<EbotApiResponse<BookingServicesSummary>>(`/bookings/${bookingId}/services/summary`);
    return { data: response.data.data };
  },

  /**
   * Add a service to booking
   * POST /api/v1/bookings/{id}/services
   */
  async addService(bookingId: number, payload: AddBookingServicePayload): Promise<{ data: BookingService }> {
    const response = await apiClient.post<EbotApiResponse<BookingService>>(`/bookings/${bookingId}/services`, payload);
    return { data: response.data.data };
  },

  /**
   * Update a service in booking
   * PUT /api/v1/bookings/{id}/services/{serviceId}
   */
  async updateService(bookingId: number, serviceId: number, payload: UpdateBookingServicePayload): Promise<{ data: BookingService }> {
    const response = await apiClient.put<EbotApiResponse<BookingService>>(`/bookings/${bookingId}/services/${serviceId}`, payload);
    return { data: response.data.data };
  },

  /**
   * Delete a service from booking
   * DELETE /api/v1/bookings/{id}/services/{serviceId}
   */
  async deleteService(bookingId: number, serviceId: number): Promise<void> {
    await apiClient.delete(`/bookings/${bookingId}/services/${serviceId}`);
  },

  async getRooms(bookingId: number): Promise<{ data: BookingRoom[] }> {
    const response = await apiClient.get<EbotApiResponse<BookingRoom[]>>(`/bookings/${bookingId}/rooms`);
    return { data: response.data.data || [] };
  },

  async getRoomsSummary(bookingId: number): Promise<{ data: BookingRoomsSummary }> {
    const response = await apiClient.get<EbotApiResponse<BookingRoomsSummary>>(`/bookings/${bookingId}/rooms/summary`);
    return { data: response.data.data };
  },

  async getPayments(bookingId: number): Promise<{ data: BookingPayment[] }> {
    const response = await apiClient.get<EbotApiResponse<BookingPayment[]>>(`/bookings/${bookingId}/payments`);
    return { data: response.data.data || [] };
  },

  async getPaymentsSummary(bookingId: number): Promise<{ data: BookingPaymentsSummary }> {
    const response = await apiClient.get<EbotApiResponse<BookingPaymentsSummary>>(`/bookings/${bookingId}/payments/summary`);
    return { data: response.data.data };
  },

  /**
   * Get list of soft-deleted bookings (syncStatus = 'deleted_on_pms')
   */
  async listDeleted(filters: BookingFilters = {}): Promise<PaginatedResult<Booking>> {
    const params = new URLSearchParams();

    // Map hotelId to ebotHotelId
    const hotelId = filters.ebotHotelId || filters.hotelId;
    if (hotelId) {
      params.append('ebotHotelId', String(hotelId));
    }

    // Pagination params
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    // Filter params
    if (filters.search) params.append('search', filters.search);
    if (filters.bookingReference) params.append('bookingReference', filters.bookingReference);
    if (filters.bookingStatus) params.append('bookingStatus', filters.bookingStatus);

    // Sort params
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<Booking[]>>(`/bookings/deleted?${params}`);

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

  /**
   * Restore a soft-deleted booking (change syncStatus from 'deleted_on_pms' to 'synced')
   */
  async restore(id: number): Promise<{ data: Booking }> {
    const response = await apiClient.post<EbotApiResponse<Booking>>(`/bookings/${id}/restore`);
    return { data: response.data.data };
  },
};
