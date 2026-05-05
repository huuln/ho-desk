import apiClient from './client';

export interface SchedulerJob {
  id: number;
  jobKey: string;
  jobName: string;
  description: string | null;
  jobType: string;
  intervalMs: number;
  intervalDisplay: string;
  enabled: boolean;
  isRunning: boolean;
  lastRunAt: string | null;
  lastResult: string | null;
  lastDetail: string | null;
  lastDurationMs: number | null;
  nextRunAt: string | null;
  totalRuns: number;
  successCount: number;
  errorCount: number;
  extraInfo: Record<string, unknown> | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export const schedulersApi = {
  /** GET /api/v1/schedulers - List all scheduled jobs */
  getAll: async (): Promise<SchedulerJob[]> => {
    const res = await apiClient.get('/schedulers');
    return res.data.data;
  },

  /** GET /api/v1/schedulers/:key - Get job details */
  getByKey: async (key: string): Promise<SchedulerJob> => {
    const res = await apiClient.get(`/schedulers/${key}`);
    return res.data.data;
  },

  /** PATCH /api/v1/schedulers/:key - Enable/disable a job */
  toggleEnabled: async (key: string, enabled: boolean): Promise<SchedulerJob> => {
    const res = await apiClient.patch(`/schedulers/${key}`, { enabled });
    return res.data.data;
  },

  /** POST /api/v1/schedulers/:key/trigger - Run a job immediately */
  trigger: async (key: string): Promise<{ success: boolean; detail?: string }> => {
    const res = await apiClient.post(`/schedulers/${key}/trigger`);
    return res.data.data;
  },

  /** GET /api/v1/schedulers/sync-room-rates/config */
  getSyncRoomRatesConfig: async (): Promise<SyncRoomRatesConfig> => {
    const res = await apiClient.get('/schedulers/sync-room-rates/config');
    return res.data.data;
  },

  /** PATCH /api/v1/schedulers/sync-room-rates/config */
  updateSyncRoomRatesConfig: async (config: {
    hotelId: number;
    hotelName?: string;
    intervalMinutes: number;
  }): Promise<{ success: boolean }> => {
    const res = await apiClient.patch('/schedulers/sync-room-rates/config', config);
    return res.data.data;
  },
};

export interface SyncRoomRatesConfig {
  hotelId: number;
  hotelName: string;
  intervalMinutes: number;
  laravelUrl: string;
}
