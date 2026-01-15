import apiClient from './client';

interface UploadResponse {
  success: boolean;
  data: {
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
    url: string;
  };
}

interface UploadMultipleResponse {
  success: boolean;
  data: Array<{
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
    url: string;
  }>;
}

// Helper to convert relative URL to full URL
const toFullUrl = (relativeUrl: string): string => {
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl; // Already full URL
  }
  // Get base URL from environment or use current origin
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
  if (apiBaseUrl.startsWith('http')) {
    // VITE_API_BASE_URL is full URL like "http://localhost:3000/api/v1"
    const origin = new URL(apiBaseUrl).origin;
    return `${origin}${relativeUrl}`;
  }
  // Use current window origin
  return `${window.location.origin}${relativeUrl}`;
};

export const uploadApi = {
  /**
   * Upload single image file
   */
  async uploadImage(file: File): Promise<{ data: UploadResponse['data'] }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<UploadResponse>('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    // API returns { success, data: {...} }, extract inner data
    // Convert relative URL to full URL for backend validation
    const data = response.data.data;
    return {
      data: {
        ...data,
        url: toFullUrl(data.url),
      }
    };
  },

  /**
   * Upload multiple image files
   */
  async uploadImages(files: File[]): Promise<{ data: UploadMultipleResponse['data'] }> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await apiClient.post<UploadMultipleResponse>('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    // API returns { success, data: [...] }, extract inner data
    // Convert relative URLs to full URLs
    const data = response.data.data.map(item => ({
      ...item,
      url: toFullUrl(item.url),
    }));
    return { data };
  },

  /**
   * Get full URL for uploaded file
   */
  getFileUrl(filename: string): string {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    return toFullUrl(`${baseUrl}/upload/files/${filename}`);
  },
};
