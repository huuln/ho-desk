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
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Enums
export type LeadStatus = 'new' | 'active' | 'inactive' | 'converted' | 'lost';
export type LeadQuality = 'hot' | 'warm' | 'cold';

// Chat Lead interface
export interface ChatLead {
  id: number;
  customerChannelId: number;
  status: LeadStatus;
  lastMessage: string | null;
  lastInteractionAt: string | null;
  followUpCount: number;
  lastFollowUpSentAt: string | null;
  nextFollowUpAt: string | null;
  convertedToBookingId: number | null;
  convertedAt: string | null;
  leadSource: string | null;
  leadQuality: LeadQuality | null;
  tags: Record<string, unknown> | null;
  notes: string | null;
  optOut: boolean;
  createdAt: string;
  updatedAt: string;
}

// Stats interface
export interface ChatLeadStats {
  status: LeadStatus;
  count: number;
}

// Query params
export interface ChatLeadQuery {
  page?: number;
  limit?: number;
  hotelId?: number;
  status?: LeadStatus;
  leadQuality?: LeadQuality;
  leadSource?: string;
  optOut?: boolean;
  converted?: boolean;
  customerChannelId?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Create DTO
export interface CreateChatLeadData {
  customerChannelId: number;
  status?: LeadStatus;
  lastMessage?: string;
  lastInteractionAt?: string;
  nextFollowUpAt?: string;
  leadSource?: string;
  leadQuality?: LeadQuality;
  tags?: Record<string, unknown>;
  notes?: string;
  optOut?: boolean;
}

// Update DTO
export interface UpdateChatLeadData {
  status?: LeadStatus;
  lastMessage?: string;
  lastInteractionAt?: string;
  followUpCount?: number;
  lastFollowUpSentAt?: string;
  nextFollowUpAt?: string;
  convertedToBookingId?: number;
  convertedAt?: string;
  leadSource?: string;
  leadQuality?: LeadQuality;
  tags?: Record<string, unknown>;
  notes?: string;
  optOut?: boolean;
}

interface PaginatedResult<T> {
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
  };
}

export const chatLeadsApi = {
  /**
   * List chat leads with filters and pagination
   */
  async list(filters: ChatLeadQuery = {}): Promise<PaginatedResult<ChatLead>> {
    const params = new URLSearchParams();

    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.hotelId) params.append('hotelId', String(filters.hotelId));
    if (filters.status) params.append('status', filters.status);
    if (filters.leadQuality) params.append('leadQuality', filters.leadQuality);
    if (filters.leadSource) params.append('leadSource', filters.leadSource);
    if (filters.optOut !== undefined) params.append('optOut', String(filters.optOut));
    if (filters.converted !== undefined) params.append('converted', String(filters.converted));
    if (filters.customerChannelId) params.append('customerChannelId', String(filters.customerChannelId));
    if (filters.search) params.append('search', filters.search);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<EbotApiResponse<ChatLead[]>>(`/chat-leads?${params}`);
    return {
      data: {
        items: response.data.data || [],
        total: response.data.pagination?.totalItems || 0,
        page: response.data.pagination?.page || 1,
        limit: response.data.pagination?.limit || 20,
      },
    };
  },

  /**
   * Get single chat lead by ID
   */
  async get(id: number): Promise<{ data: ChatLead }> {
    const response = await apiClient.get<EbotApiResponse<ChatLead>>(`/chat-leads/${id}`);
    return { data: response.data.data };
  },

  /**
   * Get stats by status
   */
  async getStats(): Promise<{ data: ChatLeadStats[] }> {
    const response = await apiClient.get<EbotApiResponse<ChatLeadStats[]>>('/chat-leads/stats');
    return { data: response.data.data || [] };
  },

  /**
   * Get leads that need follow-up
   */
  async getNeedsFollowUp(limit: number = 50): Promise<{ data: ChatLead[] }> {
    const response = await apiClient.get<EbotApiResponse<ChatLead[]>>(`/chat-leads/needs-follow-up?limit=${limit}`);
    return { data: response.data.data || [] };
  },

  /**
   * Create new chat lead
   */
  async create(data: CreateChatLeadData): Promise<{ data: ChatLead }> {
    const response = await apiClient.post<EbotApiResponse<ChatLead>>('/chat-leads', { data });
    return { data: response.data.data };
  },

  /**
   * Update chat lead
   */
  async update(id: number, data: UpdateChatLeadData): Promise<{ data: ChatLead }> {
    const response = await apiClient.put<EbotApiResponse<ChatLead>>(`/chat-leads/${id}`, { data });
    return { data: response.data.data };
  },

  /**
   * Mark lead as converted
   */
  async convert(id: number, bookingId: number): Promise<{ data: ChatLead }> {
    const response = await apiClient.patch<EbotApiResponse<ChatLead>>(`/chat-leads/${id}/convert`, { bookingId });
    return { data: response.data.data };
  },

  /**
   * Increment follow-up count
   */
  async incrementFollowUp(id: number): Promise<{ data: ChatLead }> {
    const response = await apiClient.patch<EbotApiResponse<ChatLead>>(`/chat-leads/${id}/follow-up`);
    return { data: response.data.data };
  },

  /**
   * Delete chat lead
   */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/chat-leads/${id}`);
  },
};
