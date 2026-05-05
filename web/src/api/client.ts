import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiError } from '../types';

// Simple UUID generator (no external dependency)
const generateRequestId = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// Token storage keys (must match auth.ts)
const ACCESS_TOKEN_KEY = 'access_token';

// eBot Interface Admin API - proxy /api/v1 to localhost:3000/api/v1
// NestJS has global prefix /api/v1
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor - add X-Request-Id and JWT token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add unique request ID for tracing (as per API_STANDARDS.md)
    config.headers['X-Request-Id'] = generateRequestId();

    // Add JWT token if available
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle eBot API response format
apiClient.interceptors.response.use(
  (response) => {
    // eBot API wraps response in { success, data, meta, pagination }
    // We extract for easier consumption in frontend
    return response;
  },
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized - try to refresh token
    // Skip interceptor for refresh requests to prevent infinite loop
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/refresh')) {
      originalRequest._retry = true;

      try {
        // Dynamic import to avoid circular dependency
        const { authApi } = await import('./auth');
        const refreshed = await authApi.refreshToken();

        if (refreshed) {
          // Retry original request with new token
          const token = localStorage.getItem(ACCESS_TOKEN_KEY);
          if (token) {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
          }
          return apiClient(originalRequest);
        }
      } catch {
        // Refresh failed, redirect to login
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    // eBot API error format: { success: false, error: { code, message, details } }
    console.error('API Error:', error.response?.data);
    return Promise.reject(error);
  }
);

// Helper - no longer needed for eBot API (no Sanctum auth)
export const getCsrfCookie = async (): Promise<void> => {
  // No-op for eBot Interface Admin
};

export default apiClient;
