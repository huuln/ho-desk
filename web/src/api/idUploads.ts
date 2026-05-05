import apiClient from './client';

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
  };
}

export interface IdUpload {
  id: number;
  ebotCustomerId: number;
  bookingReference: string | null;
  imageHash: string;
  imagePath: string;
  imageUrl: string;
  side: 'front' | 'back';
  ipAddress: string | null;
  createdAt: string;
}

export interface IdUploadQuery {
  page?: number;
  limit?: number;
  ebotCustomerId?: number;
  bookingReference?: string;
  side?: 'front' | 'back';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface PaginatedResult {
  data: {
    items: IdUpload[];
    total: number;
    page: number;
    limit: number;
  };
}

export const idUploadsApi = {
  async list(filters: IdUploadQuery = {}): Promise<PaginatedResult> {
    const params = new URLSearchParams();

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.ebotCustomerId) params.append('ebotCustomerId', String(filters.ebotCustomerId));
    if (filters.bookingReference) params.append('bookingReference', filters.bookingReference);
    if (filters.side) params.append('side', filters.side);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<IdUpload[]>>(`/id-uploads?${params}`);
    const pagination = response.data.pagination;
    return {
      data: {
        items: Array.isArray(response.data.data) ? response.data.data : [],
        total: pagination?.totalItems || 0,
        page: pagination?.page || 1,
        limit: pagination?.limit || 20,
      },
    };
  },

  async get(id: number): Promise<{ data: IdUpload }> {
    const response = await apiClient.get<EbotApiResponse<IdUpload>>(`/id-uploads/${id}`);
    return { data: response.data.data };
  },

  async getByBooking(bookingReference: string): Promise<{ data: IdUpload[] }> {
    const response = await apiClient.get<EbotApiResponse<IdUpload[]>>(`/id-uploads/booking/${encodeURIComponent(bookingReference)}`);
    return { data: response.data.data || [] };
  },

  async getByCustomer(customerId: number): Promise<{ data: IdUpload[] }> {
    const response = await apiClient.get<EbotApiResponse<IdUpload[]>>(`/id-uploads/customer/${customerId}`);
    return { data: response.data.data || [] };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/id-uploads/${id}`);
  },
};
