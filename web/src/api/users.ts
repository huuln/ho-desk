import apiClient from './client';

// User types matching backend DTOs
export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MANAGER = 'manager',
  STAFF = 'staff',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

export interface UserHotelAccess {
  hotelId: string;
  hotelName: string;
  role: string;
  canEdit: boolean;
  canDelete: boolean;
  canSync: boolean;
}

export interface UserResponse {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  role: string;
  status: string;
  lastLoginAt?: string;
  createdAt?: string;
  hotelAccess?: UserHotelAccess[];
}

export interface CreateUserData {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role?: UserRole;
  hotelIds?: number[];
}

export interface UpdateUserData {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordData {
  newPassword: string;
}

// Simple format (backwards compatible)
export interface AssignHotelsSimpleData {
  hotelIds: string[];
  role?: string;
}

// Detailed format with permissions
export interface HotelPermission {
  hotelId: string;
  role?: string;
  canEdit: boolean;
  canDelete: boolean;
  canSync: boolean;
}

export interface AssignHotelsDetailedData {
  hotels: HotelPermission[];
}

export type AssignHotelsData = AssignHotelsSimpleData | AssignHotelsDetailedData;

export interface UserQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: UserStatus;
}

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

// Transform eBot API response to our internal format
interface PaginatedResult<T> {
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const usersApi = {
  /**
   * Get all users with pagination and filters
   */
  async list(params: UserQueryParams = {}): Promise<PaginatedResult<UserResponse>> {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append('page', String(params.page));
    if (params.limit) queryParams.append('limit', String(params.limit));
    if (params.search) queryParams.append('search', params.search);
    if (params.role) queryParams.append('role', params.role);
    if (params.status) queryParams.append('status', params.status);

    const response = await apiClient.get<EbotApiResponse<UserResponse[]>>(`/users?${queryParams}`);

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
   * Get user by ID
   */
  async get(id: string): Promise<{ data: UserResponse }> {
    const response = await apiClient.get<EbotApiResponse<UserResponse>>(`/users/${id}`);
    return { data: response.data.data };
  },

  /**
   * Create a new user
   */
  async create(data: CreateUserData): Promise<{ data: UserResponse }> {
    const response = await apiClient.post<EbotApiResponse<UserResponse>>('/users', data);
    return { data: response.data.data };
  },

  /**
   * Update user
   */
  async update(id: string, data: UpdateUserData): Promise<{ data: UserResponse }> {
    const response = await apiClient.put<EbotApiResponse<UserResponse>>(`/users/${id}`, data);
    return { data: response.data.data };
  },

  /**
   * Delete user
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },

  /**
   * Change user password
   */
  async changePassword(id: string, data: ChangePasswordData): Promise<void> {
    await apiClient.post(`/users/${id}/change-password`, data);
  },

  /**
   * Reset user password (admin only)
   */
  async resetPassword(id: string, data: ResetPasswordData): Promise<void> {
    await apiClient.post(`/users/${id}/reset-password`, data);
  },

  /**
   * Assign hotels to user
   */
  async assignHotels(id: string, data: AssignHotelsData): Promise<{ data: UserResponse }> {
    const response = await apiClient.post<EbotApiResponse<UserResponse>>(`/users/${id}/assign-hotels`, data);
    return { data: response.data.data };
  },

  /**
   * Get user's hotels
   */
  async getUserHotels(id: string): Promise<{ data: UserHotelAccess[] }> {
    const response = await apiClient.get<EbotApiResponse<UserHotelAccess[]>>(`/users/${id}/hotels`);
    return { data: response.data.data };
  },

  /**
   * Get current user's profile
   */
  async getMyProfile(): Promise<{ data: UserResponse }> {
    const response = await apiClient.get<EbotApiResponse<UserResponse>>('/users/me/profile');
    return { data: response.data.data };
  },

  /**
   * Update current user's profile
   */
  async updateMyProfile(data: UpdateUserData): Promise<{ data: UserResponse }> {
    const response = await apiClient.put<EbotApiResponse<UserResponse>>('/users/me/profile', data);
    return { data: response.data.data };
  },
};
