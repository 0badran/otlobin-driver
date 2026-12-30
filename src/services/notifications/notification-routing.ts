import type { Href } from 'expo-router';

import type { DriverActiveOrder, NotificationItem } from '@/types/api/driver';

function extractEventName(data: Record<string, unknown> | undefined): string {
  if (!data) return '';
  if (typeof data.event === 'string' && data.event.length > 0) return data.event;
  if (typeof data.type === 'string' && data.type.length > 0) return data.type;
  return '';
}

function extractParentOrderId(data: Record<string, unknown> | undefined): number | null {
  if (!data) return null;
  const nested = data.payload as { parentOrderId?: unknown; orderId?: unknown } | undefined;
  const raw = nested?.parentOrderId ?? data.parentOrderId ?? nested?.orderId ?? data.orderId;
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export function extractNotificationDedupKey(
  data: Record<string, unknown> | undefined
): string | null {
  const event = extractEventName(data);
  const orderId = extractParentOrderId(data);
  if (event && orderId) {
    return `${event}:${orderId}`;
  }
  return null;
}

export function resolvePushNotificationRoute(
  data: Record<string, unknown> | undefined
): Href {
  const event = extractEventName(data).toLowerCase();
  const orderId = extractParentOrderId(data);

  if (event.includes('return') && orderId) {
    return { pathname: '/return-order/[id]', params: { id: String(orderId) } };
  }

  if (
    event.includes('order') ||
    event.includes('driver') ||
    event.includes('stop')
  ) {
    return '/(tabs)';
  }

  return '/(tabs)/notifications';
}

export function resolveInAppNotificationRoute(
  notification: NotificationItem,
  cachedOrders: DriverActiveOrder[] = []
): Href {
  const type = notification.type.toLowerCase();
  const body = notification.body ?? '';

  const matchedOrder = cachedOrders.find(
    (order) => Boolean(order.orderNumber) && body.includes(order.orderNumber)
  );

  if (matchedOrder) {
    if (matchedOrder.status === 'returning' || type.includes('return')) {
      return { pathname: '/return-order/[id]', params: { id: String(matchedOrder.id) } };
    }
    return '/(tabs)';
  }

  if (type.includes('order') || type.includes('driver') || type.includes('return')) {
    return '/(tabs)';
  }

  return '/(tabs)/notifications';
}
