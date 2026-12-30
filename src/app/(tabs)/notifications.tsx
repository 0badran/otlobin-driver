import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { DriverHeader } from '@/components/domain/driver-header';
import { NotificationCard } from '@/components/domain/notification-card';
import {
  EmptyStateCard,
  ErrorStateCard,
  LoadingStateCard,
} from '@/components/ui/states';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useActiveOrders } from '@/hooks/fetch-hooks/use-driver-orders';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsInfinite,
} from '@/hooks/fetch-hooks/use-notifications';
import { useTheme } from '@/hooks/use-theme';
import { resolveInAppNotificationRoute } from '@/services/notifications/notification-routing';
import { showToast } from '@/stores/feedback-store';
import type { NotificationItem } from '@/types/api/driver';
import { getArabicErrorMessage } from '@/utils/api-errors';

export default function NotificationsScreen() {
  const { colors, radius, spacing } = useTheme();
  const notificationsQuery = useNotificationsInfinite();
  const ordersQuery = useActiveOrders();
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();

  const items = useMemo(
    () =>
      notificationsQuery.data?.pages.flatMap((page) => page.notifications) ?? [],
    [notificationsQuery.data?.pages]
  );

  const unreadCount = notificationsQuery.data?.pages[0]?.unreadCount ?? 0;

  const handleNotificationPress = (item: NotificationItem) => {
    if (item.readAt === null) {
      markReadMutation.mutate(item.id);
    }
    const route = resolveInAppNotificationRoute(
      item,
      ordersQuery.data?.orders ?? []
    );
    if (route !== '/(tabs)/notifications') {
      router.navigate(route);
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0 || markAllMutation.isPending) return;
    markAllMutation.mutate(undefined, {
      onSuccess: () => {
        showToast({
          message: APP_STRINGS.notifications.allMarkedToast,
          tone: 'success',
        });
      },
      onError: (err) => {
        showToast({
          message: getArabicErrorMessage(err),
          tone: 'danger',
        });
      },
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface.default }]}>
      <DriverHeader />

      <View
        style={[
          styles.contentWrap,
          { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
        ]}>
        <View style={[styles.titleRow, { marginBottom: spacing.md }]}>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <ThemedText variant="h2">{APP_STRINGS.notifications.title}</ThemedText>
            <View
              style={[
                styles.unreadPill,
                {
                  backgroundColor:
                    unreadCount > 0
                      ? colors.status.dangerSoft
                      : colors.surface.subtle,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing.sm,
                },
              ]}>
              <ThemedText
                variant="monoSm"
                color={unreadCount > 0 ? 'onDangerSoft' : 'secondary'}
                tabularNums>
                {unreadCount}
              </ThemedText>
            </View>
          </View>

          {unreadCount > 0 ? (
            <Pressable
              onPress={handleMarkAllRead}
              hitSlop={8}
              accessibilityRole="button">
              <ThemedText variant="label" color="link">
                {APP_STRINGS.notifications.markAllRead}
              </ThemedText>
            </Pressable>
          ) : null}
        </View>

        {notificationsQuery.isLoading ? (
          <LoadingStateCard />
        ) : notificationsQuery.isError ? (
          <ErrorStateCard
            message={getArabicErrorMessage(notificationsQuery.error)}
            onRetry={() => void notificationsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyStateCard
            icon="notifications-outline"
            title={APP_STRINGS.notifications.emptyTitle}
            description={APP_STRINGS.notifications.emptyBody}
          />
        ) : (
          <FlashList
            data={items}
            keyExtractor={(item) => String(item.id)}
            contentInsetAdjustmentBehavior="automatic"
            contentContainerStyle={{ paddingBottom: spacing.xl }}
            ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
            refreshControl={
              <RefreshControl
                refreshing={notificationsQuery.isRefetching}
                onRefresh={() => void notificationsQuery.refetch()}
                tintColor={colors.brand.primary}
                colors={[colors.brand.primary]}
              />
            }
            onEndReached={() => {
              if (
                notificationsQuery.hasNextPage &&
                !notificationsQuery.isFetchingNextPage
              ) {
                void notificationsQuery.fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.4}
            renderItem={({ item }) => (
              <NotificationCard
                notification={item}
                onPress={handleNotificationPress}
              />
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  contentWrap: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadPill: {
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
