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

interface PaginatedResult<T> {
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface Song {
  id: number;
  ebotHotelId: number;
  title: string;
  artist: string | null;
  fileUrl: string | null;
  durationSeconds: number | null;
  genre: string | null;
  sortOrder: number;
  isActive: boolean;
  isDefaultPlaylist: boolean;
  songType: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SongFilters {
  page?: number;
  limit?: number;
  search?: string;
  genre?: string;
  isActive?: boolean;
  songType?: string;
  isDefaultPlaylist?: boolean;
  hotelId?: number;
}

export interface PlaylistItem {
  id: number;
  sortOrder: number;
  song: {
    id: number;
    title: string;
    artist: string | null;
    fileUrl: string | null;
    durationSeconds: number | null;
    genre: string | null;
  };
}

export const songsApi = {
  async list(filters: SongFilters = {}): Promise<PaginatedResult<Song>> {
    if (!filters.hotelId) {
      return {
        data: { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
      };
    }

    const params = new URLSearchParams();
    params.append('ebotHotelId', String(filters.hotelId));
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.genre) params.append('genre', filters.genre);
    if (filters.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters.songType) params.append('songType', filters.songType);
    if (filters.isDefaultPlaylist !== undefined) params.append('isDefaultPlaylist', String(filters.isDefaultPlaylist));

    const response = await apiClient.get<EbotApiResponse<Song[]>>(`/public/songs?${params}`);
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

  async get(id: number): Promise<{ data: Song }> {
    const response = await apiClient.get<EbotApiResponse<Song>>(`/songs/${id}`);
    return { data: response.data.data };
  },

  async create(data: Partial<Song>): Promise<{ data: Song }> {
    const response = await apiClient.post<EbotApiResponse<Song>>('/songs', { data });
    return { data: response.data.data };
  },

  async update(id: number, data: Partial<Song>): Promise<{ data: Song }> {
    const response = await apiClient.put<EbotApiResponse<Song>>(`/songs/${id}`, { data });
    return { data: response.data.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/songs/${id}`);
  },
};

export interface AudioUploadResult {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
}

export const uploadApi = {
  async uploadAudio(file: File): Promise<AudioUploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<EbotApiResponse<AudioUploadResult>>(
      '/upload/audio',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  },
};

export const playlistApi = {
  async getPlaylist(bookingId: number): Promise<{ data: PlaylistItem[] }> {
    const response = await apiClient.get<EbotApiResponse<PlaylistItem[]>>(
      `/public/bookings/${bookingId}/playlist`
    );
    return { data: response.data.data || [] };
  },

  async setPlaylist(bookingId: number, songIds: number[]): Promise<{ data: PlaylistItem[] }> {
    const response = await apiClient.put<EbotApiResponse<PlaylistItem[]>>(
      `/public/bookings/${bookingId}/playlist`,
      { songIds }
    );
    return { data: response.data.data || [] };
  },

  async addSong(bookingId: number, songId: number, sortOrder?: number): Promise<{ data: PlaylistItem[] }> {
    const response = await apiClient.post<EbotApiResponse<PlaylistItem[]>>(
      `/public/bookings/${bookingId}/playlist/songs`,
      { songId, sortOrder }
    );
    return { data: response.data.data || [] };
  },

  async removeSong(bookingId: number, songId: number): Promise<void> {
    await apiClient.delete(`/public/bookings/${bookingId}/playlist/songs/${songId}`);
  },

  async clearPlaylist(bookingId: number): Promise<void> {
    await apiClient.delete(`/public/bookings/${bookingId}/playlist`);
  },
};
