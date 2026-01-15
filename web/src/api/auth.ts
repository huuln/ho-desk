import apiClient from './client';
import { LoginCredentials, LoginResponse, User, UserHotelAccess } from '../types';

// Storage keys
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';

// Role to permissions mapping
const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: [
    'dashboard.view',
    'hotels.read', 'hotels.create', 'hotels.update', 'hotels.delete',
    'bookings.read', 'bookings.create', 'bookings.update', 'bookings.check_in', 'bookings.check_out', 'bookings.cancel',
    'customers.read', 'customers.create', 'customers.update', 'customers.delete',
    'rooms.read', 'rooms.create', 'rooms.update', 'rooms.update_status', 'rooms.delete',
    'room_types.read', 'room_types.create', 'room_types.update', 'room_types.delete',
    'room_rates.read', 'room_rates.create', 'room_rates.update', 'room_rates.delete',
    'services.read', 'services.create', 'services.update', 'services.delete',
    'faqs.read', 'faqs.create', 'faqs.update', 'faqs.delete',
    'oa_channels.read', 'oa_channels.create', 'oa_channels.update', 'oa_channels.delete',
    'users.read', 'users.create', 'users.update', 'users.delete',
    'reports.read', 'reports.export',
    'audit.read', 'system.manage',
  ],
  admin: [
    'dashboard.view',
    'hotels.read', 'hotels.update',
    'bookings.read', 'bookings.create', 'bookings.update', 'bookings.check_in', 'bookings.check_out', 'bookings.cancel',
    'customers.read', 'customers.create', 'customers.update',
    'rooms.read', 'rooms.create', 'rooms.update', 'rooms.update_status',
    'room_types.read', 'room_types.update',
    'room_rates.read', 'room_rates.create', 'room_rates.update',
    'services.read', 'services.create', 'services.update',
    'faqs.read', 'faqs.create', 'faqs.update',
    'reports.read', 'reports.export',
    'audit.read',
  ],
  manager: [
    'dashboard.view',
    'hotels.read',
    'bookings.read', 'bookings.update', 'bookings.check_in', 'bookings.check_out', 'bookings.cancel',
    'customers.read', 'customers.create', 'customers.update',
    'rooms.read', 'rooms.create', 'rooms.update', 'rooms.update_status', 'rooms.delete',
    'room_types.read', 'room_types.create', 'room_types.update', 'room_types.delete',
    'room_rates.read', 'room_rates.create', 'room_rates.update', 'room_rates.delete',
    'services.read', 'services.create', 'services.update', 'services.delete',
    'faqs.read', 'faqs.create', 'faqs.update', 'faqs.delete',
    'reports.read',
  ],
  staff: [
    'dashboard.view',
    'hotels.read',
    'bookings.read', 'bookings.check_in', 'bookings.check_out',
    'customers.read',
    'rooms.read',
    'room_types.read',
    'room_rates.read', 'room_rates.create', 'room_rates.update',
    'services.read',
    'faqs.read',
    'reports.read',
  ],
};

// Helper to get permissions for a role
const getPermissionsForRole = (role: string): string[] => {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS['staff'];
};

// Helper to transform API user to frontend User
const transformUser = (apiUser: LoginResponse['user']): User => {
  return {
    id: apiUser.id,
    email: apiUser.email,
    fullName: apiUser.fullName,
    role: apiUser.role,
    hotelIds: apiUser.hotelIds,
    roles: [apiUser.role],
    permissions: getPermissionsForRole(apiUser.role),
  };
};

// Token management
export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setTokens = (accessToken: string, refreshToken: string): void => {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = (): void => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getStoredUser = (): User | null => {
  const stored = localStorage.getItem(USER_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
};

export const setStoredUser = (user: User): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const authApi = {
  async login(credentials: LoginCredentials): Promise<{ data: { user: User } }> {
    const response = await apiClient.post<{ success: boolean; data: LoginResponse }>('/auth/login', credentials);

    const { accessToken, refreshToken, user: apiUser } = response.data.data;

    // Save tokens
    setTokens(accessToken, refreshToken);

    // Transform and save user
    const user = transformUser(apiUser);
    setStoredUser(user);

    return { data: { user } };
  },

  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch {
      // Ignore logout errors
    } finally {
      clearTokens();
    }
  },

  async me(): Promise<{ data: { user: User } }> {
    // First check stored user
    const storedUser = getStoredUser();
    const accessToken = getAccessToken();

    if (!accessToken) {
      throw new Error('Not authenticated');
    }

    try {
      // Verify token is still valid by calling /auth/me
      // API /auth/me already returns hotels array with canEdit/canDelete
      const response = await apiClient.get<{ success: boolean; data: any }>('/auth/me');

      // Update stored user with fresh data
      const apiUser = response.data.data;

      // Extract hotel access from /auth/me response (includes canEdit/canDelete/canSync)
      const hotelAccess: UserHotelAccess[] = (apiUser.hotels || []).map((h: any) => ({
        hotelId: String(h.id),
        hotelName: h.hotelName,
        role: h.role || 'staff',
        canEdit: h.canEdit ?? true,
        canDelete: h.canDelete ?? false,
        canSync: h.canSync ?? false,
      }));

      const user: User = {
        id: apiUser.userId,
        email: apiUser.email,
        fullName: storedUser?.fullName || apiUser.email,
        role: apiUser.role,
        hotelIds: apiUser.hotelIds,
        hotelAccess,
        roles: [apiUser.role],
        permissions: getPermissionsForRole(apiUser.role),
      };

      setStoredUser(user);
      return { data: { user } };
    } catch {
      // Token invalid, clear everything
      clearTokens();
      throw new Error('Session expired');
    }
  },

  async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

    if (!refreshToken) {
      return false;
    }

    try {
      const response = await apiClient.post<{ success: boolean; data: { accessToken: string } }>(
        '/auth/refresh',
        { refreshToken }
      );

      const { accessToken } = response.data.data;
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);

      return true;
    } catch {
      clearTokens();
      return false;
    }
  },
};
