import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ActiveOrderCard } from '@/components/domain/active-order-card';
import { DriverHeader } from '@/components/domain/driver-header';
import { GpsTelemetryStrip } from '@/components/domain/gps-telemetry-strip';
import { ReturningOrderCard } from '@/components/domain/returning-order-card';
import {
  SegmentedOrderTabs,
  type OrderTabKey,
} from '@/components/domain/segmented-order-tabs';
import { Button } from '@/components/ui/button';
import { NoticeBanner } from '@/components/ui/notice-banner';
import {
  EmptyStateCard,
  ErrorStateCard,
  OrderCardSkeleton,
} from '@/components/ui/states';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import {
  useActiveOrders,
  useArriveStop,
  useDeliverOrder,
  useFailDelivery,
} from '@/hooks/fetch-hooks/use-driver-orders';
import { useDriverProfile } from '@/hooks/fetch-hooks/use-driver-profile';
import { getCurrentCoordinatesOrThrow } from '@/hooks/use-driver-location-tracking';
import { useTheme } from '@/hooks/use-theme';
import type { FailDeliveryFormValues } from '@/schemas/forms';
import { useDriverStore } from '@/stores/driver-store';
import { showDialog, showToast } from '@/stores/feedback-store';
import type { DriverActiveOrder } from '@/types/api/driver';
import { getArabicErrorMessage } from '@/utils/api-errors';
import { formatPricePiasters } from '@/utils/formatters';

export default function ActiveOrdersScreen() {
  const { colors, radius, spacing } = useTheme();
  const [selectedTab, setSelectedTab] = useState<OrderTabKey>('active');
  const [arrivingStopId, setArrivingStopId] = useState<number | null>(null);
  const [deliveringOrderId, setDeliveringOrderId] = useState<number | null>(null);
  const [failingOrderId, setFailingOrderId] = useState<number | null>(null);

  const gpsStatus = useDriverStore((s) => s.gpsState.status);
  const profileQuery = useDriverProfile();
  const ordersQuery = useActiveOrders();
  const arriveMutation = useArriveStop();
  const deliverMutation = useDeliverOrder();
  const failMutation = useFailDelivery();

  const profile = profileQuery.data?.profile;

  const { activeOrders, returningOrders } = useMemo(() => {
    const all = ordersQuery.data?.orders ?? [];
    const active: DriverActiveOrder[] = [];
    const returning: DriverActiveOrder[] = [];
    for (const order of all) {
      if (order.status === 'returning') {
        returning.push(order);
      } else if (
        order.status !== 'delivered' &&
        order.status !== 'returned' &&
        order.status !== 'cancelled'
      ) {
        active.push(order);
      }
    }
    return { activeOrders: active, returningOrders: returning };
  }, [ordersQuery.data?.orders]);

  const handleArriveStop = async (stopId: number) => {
    setArrivingStopId(stopId);
    try {
      const coords = await getCurrentCoordinatesOrThrow();
      await arriveMutation.mutateAsync({ stopId, coords });
    } catch (err) {
      showToast({
        message:
          err instanceof Error && err.message === APP_STRINGS.gps.locationRequiredError
            ? err.message
            : getArabicErrorMessage(err),
        tone: 'danger',
        durationMs: 4000,
      });
    } finally {
      setArrivingStopId(null);
    }
  };

  const handleDeliverOrder = (order: DriverActiveOrder) => {
    showDialog({
      title: APP_STRINGS.orders.deliverDialogTitle,
      message: `${APP_STRINGS.orders.deliverDialogMessagePrefix} ${formatPricePiasters(order.totalCustomerDuePiasters)}؟`,
      tone: 'success',
      actions: [
        { label: APP_STRINGS.common.cancel, variant: 'outline' },
        {
          label: APP_STRINGS.orders.deliverDialogConfirm,
          variant: 'primary',
          onPress: async () => {
            setDeliveringOrderId(order.id);
            try {
              await deliverMutation.mutateAsync(order.id);
              showToast({
                message: APP_STRINGS.orders.deliverSuccessToast,
                tone: 'success',
              });
            } catch (err) {
              showToast({
                message: getArabicErrorMessage(err),
                tone: 'danger',
                durationMs: 4000,
              });
            } finally {
              setDeliveringOrderId(null);
            }
          },
        },
      ],
    });
  };

  const handleFailDelivery = async (
    order: DriverActiveOrder,
    values: FailDeliveryFormValues
  ) => {
    setFailingOrderId(order.id);
    try {
      await failMutation.mutateAsync({
        parentOrderId: order.id,
        payload: {
          reason: values.reason,
          deliveryFeePaidByCustomer: values.deliveryFeePaidByCustomer,
          note: values.note?.trim() || undefined,
        },
      });
      showToast({
        message: APP_STRINGS.orders.failSuccessToast,
        tone: 'warning',
      });
      router.push({
        pathname: '/return-order/[id]',
        params: { id: String(order.id) },
      });
    } catch (err) {
      showToast({
        message: getArabicErrorMessage(err),
        tone: 'danger',
        durationMs: 4000,
      });
    } finally {
      setFailingOrderId(null);
    }
  };

  const handleRefresh = () => {
    void ordersQuery.refetch();
    void profileQuery.refetch();
  };

  const isBroadcastActive =
    gpsStatus === 'foreground' || gpsStatus === 'background';

  return (
    <View style={[styles.root, { backgroundColor: colors.surface.default }]}>
      <DriverHeader />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xl,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={ordersQuery.isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.brand.primary}
            colors={[colors.brand.primary]}
          />
        }>
        <View style={[styles.inner, { gap: spacing.lg }]}>
          <GpsTelemetryStrip onActionPress={() => void getCurrentCoordinatesOrThrow().catch(() => undefined)} />

          {profile?.isAvailable === false ? (
            <NoticeBanner
              tone="warning"
              title={APP_STRINGS.availability.unavailableBannerTitle}
              message={APP_STRINGS.availability.unavailableBannerBody}
            />
          ) : null}

          {profile?.hasDefaultPassword ? (
            <NoticeBanner
              tone="info"
              title={APP_STRINGS.orders.defaultPasswordTitle}
              message={APP_STRINGS.orders.defaultPasswordBody}
              actionLabel={APP_STRINGS.orders.defaultPasswordAction}
              onAction={() => router.navigate('/(tabs)/profile')}
            />
          ) : null}

          <SegmentedOrderTabs
            value={selectedTab}
            activeCount={activeOrders.length}
            returningCount={returningOrders.length}
            onChange={setSelectedTab}
          />

          {ordersQuery.isLoading ? (
            <OrderCardSkeleton />
          ) : ordersQuery.isError ? (
            <ErrorStateCard
              message={getArabicErrorMessage(ordersQuery.error)}
              onRetry={handleRefresh}
            />
          ) : selectedTab === 'active' ? (
            activeOrders.length === 0 ? (
              <EmptyStateCard
                icon="cube-outline"
                title={APP_STRINGS.orders.emptyActiveTitle}
                description={APP_STRINGS.orders.emptyActiveBody}>
                <View
                  style={[
                    styles.broadcastRow,
                    {
                      backgroundColor: colors.surface.subtle,
                      borderColor: colors.border.default,
                      borderRadius: radius.md,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.md,
                      gap: spacing.sm,
                    },
                  ]}>
                  <View style={[styles.row, { gap: spacing.sm }]}>
                    <Ionicons
                      name="radio-outline"
                      size={18}
                      color={
                        isBroadcastActive ? colors.brand.secondary : colors.text.muted
                      }
                    />
                    <ThemedText variant="bodySm" color="secondary">
                      {APP_STRINGS.orders.broadcastStatusLabel}
                    </ThemedText>
                  </View>
                  <ThemedText
                    variant="small"
                    color={isBroadcastActive ? 'link' : 'muted'}>
                    {isBroadcastActive
                      ? APP_STRINGS.orders.broadcastActive
                      : APP_STRINGS.orders.broadcastInactive}
                  </ThemedText>
                </View>

                <Button
                  title={APP_STRINGS.orders.refreshButton}
                  variant="primary"
                  size="sm"
                  fullWidth
                  loading={ordersQuery.isRefetching}
                  onPress={handleRefresh}
                  leftIcon={
                    <Ionicons
                      name="refresh"
                      size={18}
                      color={colors.brand.onPrimary}
                    />
                  }
                />
              </EmptyStateCard>
            ) : (
              <View style={{ gap: spacing.lg }}>
                {activeOrders.map((order) => (
                  <ActiveOrderCard
                    key={order.id}
                    order={order}
                    arrivingStopId={arrivingStopId}
                    delivering={deliveringOrderId === order.id}
                    failing={failingOrderId === order.id}
                    onArriveStop={(stopId) => void handleArriveStop(stopId)}
                    onDeliver={handleDeliverOrder}
                    onFailDelivery={(target, values) =>
                      void handleFailDelivery(target, values)
                    }
                  />
                ))}
              </View>
            )
          ) : returningOrders.length === 0 ? (
            <EmptyStateCard
              icon="return-up-back-outline"
              title={APP_STRINGS.orders.emptyReturningTitle}
              description={APP_STRINGS.orders.emptyReturningBody}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {returningOrders.map((order) => (
                <ReturningOrderCard
                  key={order.id}
                  order={order}
                  onOpen={(orderId) =>
                    router.push({
                      pathname: '/return-order/[id]',
                      params: { id: String(orderId) },
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  broadcastRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
