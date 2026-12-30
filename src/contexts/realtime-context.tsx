import { type InfiniteData, useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';

import { APP_STRINGS } from '@/constants/strings';
import { useAuth } from '@/contexts/auth-context';
import { queryKeys } from '@/hooks/fetch-hooks/query-keys';
import {
  extractNotificationDedupKey,
  resolvePushNotificationRoute,
} from '@/services/notifications/notification-routing';
import {
  markAlertSeen,
  triggerOrderAlert,
} from '@/services/notifications/order-alert-service';
import {
  type NotificationPermissionState,
  type PushRegistrationResult,
  registerPushTokenForSession,
  syncAppBadgeCount,
} from '@/services/notifications/push-service';
import {
  connectDriverSocket,
  disconnectDriverSocket,
  subscribeToOrderRoom,
  type SocketConnectionState,
} from '@/services/realtime/socket-client';
import { showToast } from '@/stores/feedback-store';
import type { ActiveOrdersResponse, NotificationListResponse } from '@/types/api/driver';
import type {
  DriverNotificationPayload,
  DriverOrderAssignedPayload,
  DriverOrderCancelledPayload,
} from '@/types/realtime';

interface RealtimeContextValue {
  connectionState: SocketConnectionState;
  isConnected: boolean;
  subscribeToOrder: (parentOrderId: number) => void;
  notificationStatus: NotificationPermissionState;
  canAskNotificationPermission: boolean;
  refreshNotificationPermission: (
    promptIfNeeded?: boolean
  ) => Promise<PushRegistrationResult>;
}

const DEFAULT_PUSH_RESULT: PushRegistrationResult = {
  status: 'checking',
  token: null,
  canAskAgain: true,
};

const RealtimeContext = createContext<RealtimeContextValue>({
  connectionState: 'disconnected',
  isConnected: false,
  subscribeToOrder: () => undefined,
  notificationStatus: 'checking',
  canAskNotificationPermission: true,
  refreshNotificationPermission: async () => DEFAULT_PUSH_RESULT,
});

function isSameQueryKey(a: readonly unknown[], b: readonly unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { isHydrated, isAuthenticated, clearSession } = useAuth();
  const [connectionState, setConnectionState] =
    useState<SocketConnectionState>('disconnected');
  const [notificationStatus, setNotificationStatus] =
    useState<NotificationPermissionState>('checking');
  const [canAskNotificationPermission, setCanAskNotificationPermission] =
    useState(true);

  const knownOrderIdsRef = useRef<Set<number> | null>(null);
  const handledNotificationIdsRef = useRef<Set<string>>(new Set());

  const subscribeToOrder = useCallback((parentOrderId: number) => {
    subscribeToOrderRoom(parentOrderId);
  }, []);

  const refreshNotificationPermission = useCallback(
    async (promptIfNeeded = true): Promise<PushRegistrationResult> => {
      const result = await registerPushTokenForSession({ promptIfNeeded });
      setNotificationStatus(result.status);
      setCanAskNotificationPermission(result.canAskAgain ?? false);
      return result;
    },
    []
  );

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) {
      knownOrderIdsRef.current = null;
      disconnectDriverSocket();
      return;
    }

    let isCancelled = false;

    const invalidateAll = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    };

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null
    ) => {
      if (!response) return;
      const identifier = response.notification.request.identifier;
      if (handledNotificationIdsRef.current.has(identifier)) return;
      handledNotificationIdsRef.current.add(identifier);

      const data = response.notification.request.content.data as
        | Record<string, unknown>
        | undefined;
      router.navigate(resolvePushNotificationRoute(data));

      try {
        Notifications.clearLastNotificationResponse();
      } catch {
        // Ignore on unsupported runtimes
      }
    };

    void registerPushTokenForSession({ promptIfNeeded: true }).then((result) => {
      if (isCancelled) return;
      setNotificationStatus(result.status);
      setCanAskNotificationPermission(result.canAskAgain ?? false);
    });

    const setupSocket = async () => {
      const socket = await connectDriverSocket({
        onStateChange: (next) => {
          if (!isCancelled) setConnectionState(next);
        },
        onAuthFatal: () => {
          void clearSession();
        },
      });

      if (!socket || isCancelled) return;

      socket.off('order:driver_assigned');
      socket.off('driver:order_assigned');
      socket.off('order:cancelled');
      socket.off('order:delivered');
      socket.off('order:delivery_failed');
      socket.off('store:stop_cancelled');
      socket.off('notification:new');

      const handleOrderAssigned = (payload: DriverOrderAssignedPayload) => {
        const orderId = payload?.parentOrderId ?? payload?.orderId;
        if (orderId && knownOrderIdsRef.current) {
          knownOrderIdsRef.current.add(orderId);
        }
        invalidateAll();
        const body = payload?.orderNumber
          ? `#${payload.orderNumber}`
          : orderId
            ? `#${orderId}`
            : APP_STRINGS.realtime.newOrderTitle;
        void triggerOrderAlert({
          dedupKey: orderId ? `order:assigned:${orderId}` : undefined,
          title: APP_STRINGS.realtime.newOrderTitle,
          body,
          event: 'order:driver_assigned',
          parentOrderId: orderId,
          urgent: true,
          onPress: () => router.navigate('/(tabs)'),
        });
        showToast({
          message: `${APP_STRINGS.realtime.newOrderTitle} (${body})`,
          tone: 'info',
          durationMs: 5000,
          action: {
            label: APP_STRINGS.common.viewDetails,
            onPress: () => router.navigate('/(tabs)'),
          },
        });
      };

      const handleOrderCancelled = (payload: DriverOrderCancelledPayload) => {
        const orderId = payload?.parentOrderId ?? payload?.orderId;
        invalidateAll();
        const codeText = payload?.orderNumber ? `#${payload.orderNumber}` : '';
        const body = payload?.reason
          ? `${codeText} — ${payload.reason}`.trim()
          : codeText;
        void triggerOrderAlert({
          dedupKey: orderId ? `order:cancelled:${orderId}` : undefined,
          title: APP_STRINGS.realtime.orderCancelledTitle,
          body: body || APP_STRINGS.realtime.orderCancelledTitle,
          event: 'order:cancelled',
          parentOrderId: orderId,
          urgent: true,
          onPress: () => router.navigate('/(tabs)'),
        });
        showToast({
          message: codeText
            ? `${APP_STRINGS.realtime.orderCancelledTitle} (${codeText})`
            : APP_STRINGS.realtime.orderCancelledTitle,
          tone: 'danger',
          durationMs: 5000,
        });
      };

      socket.on('order:driver_assigned', handleOrderAssigned);
      socket.on('driver:order_assigned', handleOrderAssigned);
      socket.on('order:cancelled', handleOrderCancelled);
      socket.on('store:stop_cancelled', () => invalidateAll());
      socket.on('order:delivered', () => invalidateAll());
      socket.on('order:delivery_failed', () => invalidateAll());
      socket.on('notification:new', (payload: DriverNotificationPayload) => {
        invalidateAll();
        if (payload?.body) {
          showToast({
            message: payload.body,
            tone: 'info',
            durationMs: 4000,
          });
        }
      });

      socket.onAny((eventName: string) => {
        if (
          eventName.startsWith('driver:') ||
          eventName.startsWith('order:') ||
          eventName.startsWith('stop:')
        ) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
        }
        if (eventName.startsWith('notification:')) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
        }
      });
    };

    void setupSocket();

    const syncBadgeFromCache = () => {
      const notifData = queryClient.getQueryData<
        InfiniteData<NotificationListResponse>
      >(queryKeys.notifications);
      const unreadCount = notifData?.pages[0]?.unreadCount ?? 0;
      void syncAppBadgeCount(unreadCount);
    };

    const unsubscribeCache = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== 'updated' || event.action.type !== 'success') return;
      const key = event.query.queryKey;

      if (isSameQueryKey(key, queryKeys.activeOrders)) {
        const data = event.query.state.data as ActiveOrdersResponse | undefined;
        const orders = data?.orders;
        if (Array.isArray(orders)) {
          for (const order of orders) {
            subscribeToOrderRoom(order.id);
          }

          const nextIds = new Set(orders.map((o) => o.id));
          if (knownOrderIdsRef.current === null) {
            knownOrderIdsRef.current = nextIds;
          } else {
            const previousIds = knownOrderIdsRef.current;
            knownOrderIdsRef.current = nextIds;

            for (const order of orders) {
              if (!previousIds.has(order.id)) {
                void triggerOrderAlert({
                  dedupKey: `order:assigned:${order.id}`,
                  title: APP_STRINGS.realtime.newOrderTitle,
                  body: `#${order.orderNumber}`,
                  event: 'order:driver_assigned',
                  parentOrderId: order.id,
                  urgent: true,
                  onPress: () => router.navigate('/(tabs)'),
                }).then((alerted) => {
                  if (alerted) {
                    showToast({
                      message: `${APP_STRINGS.realtime.newOrderTitle} (#${order.orderNumber})`,
                      tone: 'info',
                      durationMs: 5000,
                      action: {
                        label: APP_STRINGS.common.viewDetails,
                        onPress: () => router.navigate('/(tabs)'),
                      },
                    });
                  }
                });
              }
            }
          }
        }
      } else if (isSameQueryKey(key, queryKeys.notifications)) {
        syncBadgeFromCache();
      }
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
        void queryClient.invalidateQueries({ queryKey: queryKeys.driverProfile });
        void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
        void refreshNotificationPermission(false);
      }
    });

    let notifReceivedSub: Notifications.EventSubscription | null = null;
    let notifResponseSub: Notifications.EventSubscription | null = null;

    if (Platform.OS !== 'web') {
      try {
        handleNotificationResponse(Notifications.getLastNotificationResponse());
      } catch {
        // Ignore on unsupported runtimes
      }

      notifReceivedSub = Notifications.addNotificationReceivedListener(
        (notification) => {
          const trigger = notification.request.trigger;
          const isRemotePush =
            trigger !== null &&
            typeof trigger === 'object' &&
            'type' in trigger &&
            trigger.type === 'push';

          if (!isRemotePush) return;

          const data = notification.request.content.data as
            | Record<string, unknown>
            | undefined;
          const dedupKey = extractNotificationDedupKey(data);
          if (dedupKey) {
            markAlertSeen(dedupKey);
          }
          invalidateAll();
        }
      );

      notifResponseSub = Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse
      );
    }

    return () => {
      isCancelled = true;
      unsubscribeCache();
      appStateSub.remove();
      notifReceivedSub?.remove();
      notifResponseSub?.remove();
      disconnectDriverSocket();
    };
  }, [clearSession, isAuthenticated, isHydrated, queryClient, refreshNotificationPermission]);

  const effectiveConnectionState: SocketConnectionState = isAuthenticated
    ? connectionState
    : 'disconnected';

  return (
    <RealtimeContext.Provider
      value={{
        connectionState: effectiveConnectionState,
        isConnected: effectiveConnectionState === 'connected',
        subscribeToOrder,
        notificationStatus,
        canAskNotificationPermission,
        refreshNotificationPermission,
      }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
