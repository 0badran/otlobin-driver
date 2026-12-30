import { apiRequest } from '@/services/api/client';
import type {
  MarkAllReadResponse,
  NotificationListResponse,
  NotificationResponse,
} from '@/types/api/driver';

export const notificationsApi = {
  list: (params?: { cursor?: number; limit?: number }) =>
    apiRequest<NotificationListResponse>('/api/v1/notifications', {
      query: {
        cursor: params?.cursor,
        limit: params?.limit ?? 20,
      },
    }),

  markRead: (notificationId: number) =>
    apiRequest<NotificationResponse>(`/api/v1/notifications/${notificationId}/read`, {
      method: 'POST',
    }),

  markAllRead: () =>
    apiRequest<MarkAllReadResponse>('/api/v1/notifications/read-all', {
      method: 'POST',
    }),
};
