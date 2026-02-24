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
  pagination?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export type FailedRegistrationStatus = 'pending' | 'retrying' | 'resolved' | 'dismissed';

export interface FailedRegistration {
  id: number;
  hotel_id: number;
  booking_reference: string;
  customer_name: string | null;
  customer_id: number | null;
  guest_face_image_url: string;
  error_code: string | null;
  error_message: string | null;
  attempt_count: number;
  status: FailedRegistrationStatus;
  failed_at: string | null;
  last_retry_at: string | null;
  resolved_at: string | null;
  hawkwise_person_id?: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface FailedRegistrationFilters {
  hotelId?: number;
  status?: FailedRegistrationStatus | 'all';
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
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

export const hawkwiseApi = {
  /**
   * Get list of failed Hawkwise registrations
   */
  async getFailedRegistrations(filters: FailedRegistrationFilters = {}): Promise<PaginatedResult<FailedRegistration>> {
    const params = new URLSearchParams();

    if (filters.hotelId) params.append('hotel_id', String(filters.hotelId));
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.fromDate) params.append('from_date', filters.fromDate);
    if (filters.toDate) params.append('to_date', filters.toDate);

    const response = await apiClient.get<EbotApiResponse<FailedRegistration[]>>(
      `/hawkwise/failed-registrations?${params}`
    );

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
   * Retry a failed registration
   */
  async retryRegistration(id: number): Promise<{ data: FailedRegistration }> {
    const response = await apiClient.post<EbotApiResponse<FailedRegistration>>(
      `/hawkwise/failed-registrations/${id}/retry`
    );
    return { data: response.data.data };
  },

  /**
   * Dismiss a failed registration
   */
  async dismissRegistration(id: number): Promise<void> {
    await apiClient.delete(`/hawkwise/failed-registrations/${id}`);
  },

  /**
   * Bulk retry multiple failed registrations
   */
  async bulkRetry(ids: number[]): Promise<{ data: { success: number; failed: number } }> {
    const response = await apiClient.post<EbotApiResponse<{ success: number; failed: number }>>(
      '/hawkwise/failed-registrations/bulk-retry',
      { ids }
    );
    return { data: response.data.data };
  },

  /**
   * Bulk dismiss multiple failed registrations
   */
  async bulkDismiss(ids: number[]): Promise<void> {
    await apiClient.post('/hawkwise/failed-registrations/bulk-dismiss', { ids });
  },
};
