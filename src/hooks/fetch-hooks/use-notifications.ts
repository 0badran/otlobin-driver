import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/hooks/fetch-hooks/query-keys';
import { notificationsApi } from '@/services/api/notifications.api';
import { useDriverStore } from '@/stores/driver-store';

export function useNotificationsInfinite() {
  const isAuthenticated = useDriverStore((s) => s.isAuthenticated);
  return useInfiniteQuery({
    queryKey: queryKeys.notifications,
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      notificationsApi.list({ cursor: pageParam, limit: 20 }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: isAuthenticated,
  });
}

export function useUnreadNotificationsCount(): number {
  const { data } = useNotificationsInfinite();
  return data?.pages[0]?.unreadCount ?? 0;
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: number) => notificationsApi.markRead(notificationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}
