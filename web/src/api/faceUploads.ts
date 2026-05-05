import apiClient from './client';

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
  };
}

// Match status
export type MatchStatus = 'pending' | 'matched' | 'not_matched' | 'error';

// Face Upload Log interface
export interface FaceUpload {
  id: number;
  ebotCustomerId: number;
  bookingReference: string;
  imageHash: string;
  imagePath: string;
  imageUrl: string; // Full URL for displaying image (built from FACE_UPLOAD_BASE_URL + imagePath)
  matchScore: number | null;
  matchStatus: MatchStatus;
  processedAt: string | null;
  ipAddress: string | null;
  createdAt: string;
}

// Query params
export interface FaceUploadQuery {
  page?: number;
  limit?: number;
  ebotCustomerId?: number;
  bookingReference?: string;
  matchStatus?: MatchStatus;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Create DTO
export interface CreateFaceUploadData {
  ebotCustomerId: number;
  bookingReference: string;
  imageHash: string;
  imagePath: string;
  matchScore?: number;
  matchStatus?: MatchStatus;
  processedAt?: string;
  ipAddress?: string;
}

// Update match result DTO
export interface UpdateMatchResultData {
  matchScore?: number;
  matchStatus?: MatchStatus;
  processedAt?: string;
}

interface PaginatedResult {
  data: {
    items: FaceUpload[];
    total: number;
    page: number;
    limit: number;
  };
}

export const faceUploadsApi = {
  /**
   * List face upload logs with filters and pagination
   */
  async list(filters: FaceUploadQuery = {}): Promise<PaginatedResult> {
    const params = new URLSearchParams();

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.ebotCustomerId) params.append('ebotCustomerId', String(filters.ebotCustomerId));
    if (filters.bookingReference) params.append('bookingReference', filters.bookingReference);
    if (filters.matchStatus) params.append('matchStatus', filters.matchStatus);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<FaceUpload[]>>(`/face-uploads?${params}`);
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

  /**
   * Get single face upload log by ID
   */
  async get(id: number): Promise<{ data: FaceUpload }> {
    const response = await apiClient.get<EbotApiResponse<FaceUpload>>(`/face-uploads/${id}`);
    return { data: response.data.data };
  },

  /**
   * Get face uploads by booking reference
   */
  async getByBooking(bookingReference: string): Promise<{ data: FaceUpload[] }> {
    const response = await apiClient.get<EbotApiResponse<FaceUpload[]>>(`/face-uploads/booking/${encodeURIComponent(bookingReference)}`);
    return { data: response.data.data || [] };
  },

  /**
   * Get face uploads by customer ID
   */
  async getByCustomer(customerId: number): Promise<{ data: FaceUpload[] }> {
    const response = await apiClient.get<EbotApiResponse<FaceUpload[]>>(`/face-uploads/customer/${customerId}`);
    return { data: response.data.data || [] };
  },

  /**
   * Create new face upload log
   */
  async create(data: CreateFaceUploadData): Promise<{ data: FaceUpload }> {
    const response = await apiClient.post<EbotApiResponse<FaceUpload>>('/face-uploads', data);
    return { data: response.data.data };
  },

  /**
   * Update match result
   */
  async updateMatchResult(id: number, data: UpdateMatchResultData): Promise<{ data: FaceUpload }> {
    const response = await apiClient.patch<EbotApiResponse<FaceUpload>>(`/face-uploads/${id}/match-result`, data);
    return { data: response.data.data };
  },

  /**
   * Delete face upload log
   */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/face-uploads/${id}`);
  },
};
