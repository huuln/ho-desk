import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserHotelAccess } from '../types';
import { authApi } from '../api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  // Hotel-level permission helpers
  canEditHotel: (hotelId: number | string | null | undefined) => boolean;
  canDeleteHotel: (hotelId: number | string | null | undefined) => boolean;
  canSyncHotel: (hotelId: number | string | null | undefined) => boolean;
  getHotelAccess: (hotelId: number | string | null | undefined) => UserHotelAccess | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      setUser(response.data.user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    setUser(response.data.user);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const isSuperAdmin = useCallback((): boolean => {
    if (!user) return false;
    return user.role === 'super_admin' ||
           user.roles.includes('super_admin') ||
           user.roles.includes('Super Admin');
  }, [user]);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    // Super Admin has all permissions
    if (isSuperAdmin()) return true;
    return user.permissions.includes(permission);
  }, [user, isSuperAdmin]);

  const hasAnyPermission = useCallback((permissions: string[]): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    return permissions.some(p => user.permissions.includes(p));
  }, [user, isSuperAdmin]);

  /**
   * Get hotel access info for a specific hotel
   */
  const getHotelAccess = useCallback((hotelId: number | string | null | undefined): UserHotelAccess | null => {
    if (!user || !hotelId) return null;
    if (!user.hotelAccess) return null;

    const hotelIdStr = String(hotelId);
    return user.hotelAccess.find(h => String(h.hotelId) === hotelIdStr) || null;
  }, [user]);

  /**
   * Check if user can edit resources in a specific hotel
   * - super_admin: always true
   * - other users: check canEdit in hotelAccess
   */
  const canEditHotel = useCallback((hotelId: number | string | null | undefined): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    if (!hotelId) return false;

    const access = getHotelAccess(hotelId);
    return access?.canEdit ?? false;
  }, [user, isSuperAdmin, getHotelAccess]);

  /**
   * Check if user can delete resources in a specific hotel
   * - super_admin: always true
   * - other users: check canDelete in hotelAccess
   */
  const canDeleteHotel = useCallback((hotelId: number | string | null | undefined): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    if (!hotelId) return false;

    const access = getHotelAccess(hotelId);
    return access?.canDelete ?? false;
  }, [user, isSuperAdmin, getHotelAccess]);

  /**
   * Check if user can sync data for a specific hotel
   * - super_admin: always true
   * - other users: check canSync in hotelAccess
   */
  const canSyncHotel = useCallback((hotelId: number | string | null | undefined): boolean => {
    if (!user) return false;
    if (isSuperAdmin()) return true;
    if (!hotelId) return false;

    const access = getHotelAccess(hotelId);
    return access?.canSync ?? false;
  }, [user, isSuperAdmin, getHotelAccess]);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    hasPermission,
    hasAnyPermission,
    canEditHotel,
    canDeleteHotel,
    canSyncHotel,
    getHotelAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
