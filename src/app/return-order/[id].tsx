import Ionicons from '@expo/vector-icons/Ionicons';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReturnStopOtpCard } from '@/components/domain/return-stop-otp-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HeaderBackButton } from '@/components/ui/header-back-button';
import { NoticeBanner } from '@/components/ui/notice-banner';
import { EmptyStateCard, LoadingStateCard } from '@/components/ui/states';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { queryKeys } from '@/hooks/fetch-hooks/query-keys';
import {
  useActiveOrders,
  useArriveReturnStop,
} from '@/hooks/fetch-hooks/use-driver-orders';
import { getCurrentCoordinatesOrThrow } from '@/hooks/use-driver-location-tracking';
import { useTheme } from '@/hooks/use-theme';
import { useDriverStore } from '@/stores/driver-store';
import { showToast } from '@/stores/feedback-store';
import { getArabicErrorMessage } from '@/utils/api-errors';
import { formatPricePiasters } from '@/utils/formatters';

export default function ReturnOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Number(id);
  const { colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [loadingStopId, setLoadingStopId] = useState<number | null>(null);
  const ordersQuery = useActiveOrders();
  const arriveReturnMutation = useArriveReturnStop();
  const failSummary = useDriverStore((s) =>
    Number.isFinite(orderId) ? s.failDeliverySummaries[orderId] : undefined
  );

  const order = ordersQuery.data?.orders.find((o) => o.id === orderId);
  const returningStops =
    order?.stops.filter(
      (s) => s.status === 'returning' || s.status === 'returned'
    ) ?? [];
  const allReturned =
    returningStops.length > 0 &&
    returningStops.every((s) => s.status === 'returned');

  const refundTotal = returningStops.reduce(
    (sum, s) => sum + s.driverPayStorePiasters,
    0
  );
  const deliveryFeeTotal = order
    ? order.baseDeliveryFeePiasters + order.extraStopsFeePiasters
    : 0;

  const handleArriveReturn = async (stopId: number) => {
    setLoadingStopId(stopId);
    try {
      const coords = await getCurrentCoordinatesOrThrow();
      await arriveReturnMutation.mutateAsync({ stopId, coords });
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
      setLoadingStopId(null);
    }
  };

  const handleRefresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface.default }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surface.raised,
            borderBottomColor: colors.border.default,
            paddingTop: Math.max(insets.top, spacing.sm),
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.md,
          },
        ]}>
        <View style={[styles.headerInner, { gap: spacing.sm }]}>
          <View style={[styles.headerStart, { gap: spacing.sm }]}>
            <HeaderBackButton onPress={() => router.replace('/(tabs)')} />
            <View>
              <ThemedText variant="title">{APP_STRINGS.returnOrder.title}</ThemedText>
              {order ? (
                <ThemedText variant="monoSm" color="secondary" ltr>
                  {`#${order.orderNumber}`}
                </ThemedText>
              ) : null}
            </View>
          </View>
          <Badge label={APP_STRINGS.returnOrder.statusBadge} tone="warning" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: Math.max(insets.bottom + spacing.xl, spacing.xxl),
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
          {ordersQuery.isLoading ? (
            <LoadingStateCard />
          ) : !order ? (
            <EmptyStateCard
              icon="return-up-back-outline"
              title={APP_STRINGS.returnOrder.notFoundTitle}
              description={APP_STRINGS.returnOrder.notFoundBody}>
              <Button
                title={APP_STRINGS.returnOrder.backToOrdersButton}
                variant="primary"
                fullWidth
                onPress={() => router.replace('/(tabs)')}
              />
            </EmptyStateCard>
          ) : (
            <>
              <Card style={{ gap: spacing.md }}>
                <View
                  style={[
                    styles.summaryHeader,
                    {
                      borderBottomColor: colors.border.default,
                      paddingBottom: spacing.md,
                      gap: spacing.sm,
                    },
                  ]}>
                  <View
                    style={[
                      styles.summaryIcon,
                      {
                        backgroundColor: colors.status.warningSoft,
                        borderRadius: radius.md,
                      },
                    ]}>
                    <Ionicons
                      name="return-up-back"
                      size={20}
                      color={colors.status.onWarningSoft}
                    />
                  </View>
                  <View style={styles.flex1}>
                    <ThemedText variant="title">
                      {APP_STRINGS.returnOrder.summaryTitle}
                    </ThemedText>
                    <ThemedText variant="bodySm" color="secondary">
                      {`${APP_STRINGS.returnOrder.reasonPrefix} ${
                        failSummary
                          ? APP_STRINGS.orders.failReasons[failSummary.reason]
                          : order.cancelReason ?? '—'
                      }`}
                    </ThemedText>
                  </View>
                </View>

                <View style={{ gap: spacing.sm }}>
                  {failSummary ? (
                    <>
                      <View style={styles.kvRow}>
                        <ThemedText variant="bodySm" color="secondary">
                          {APP_STRINGS.returnOrder.deliveryFeePaidLabel}
                        </ThemedText>
                        <ThemedText variant="monoSm" color="primary" tabularNums>
                          {failSummary.deliveryFeePaidByCustomer
                            ? formatPricePiasters(deliveryFeeTotal)
                            : APP_STRINGS.returnOrder.deliveryFeeNotPaid}
                        </ThemedText>
                      </View>
                      <View style={styles.kvRow}>
                        <ThemedText variant="bodySm" color="secondary">
                          {APP_STRINGS.returnOrder.addedDebtLabel}
                        </ThemedText>
                        <ThemedText variant="monoSm" color="primary" tabularNums>
                          {formatPricePiasters(failSummary.addedDebtPiasters)}
                        </ThemedText>
                      </View>
                    </>
                  ) : null}

                  <View
                    style={[
                      styles.kvRow,
                      {
                        borderTopColor: colors.border.default,
                        borderTopWidth: failSummary ? 1 : 0,
                        paddingTop: failSummary ? spacing.sm : 0,
                      },
                    ]}>
                    <ThemedText variant="label" color="primary">
                      {APP_STRINGS.returnOrder.refundFromStoreLabel}
                    </ThemedText>
                    <ThemedText variant="monoMd" color="primary" tabularNums>
                      {formatPricePiasters(
                        refundTotal || order.totalDriverPayStoresPiasters
                      )}
                    </ThemedText>
                  </View>
                </View>

                {failSummary?.customerAutoBanned ? (
                  <NoticeBanner
                    tone="warning"
                    message={APP_STRINGS.returnOrder.customerAutoBannedBanner}
                  />
                ) : null}
              </Card>

              {allReturned ? (
                <NoticeBanner
                  tone="success"
                  title={APP_STRINGS.returnOrder.allReturnedTitle}
                  message={APP_STRINGS.returnOrder.allReturnedBody}
                />
              ) : null}

              <View style={{ gap: spacing.md }}>
                {returningStops.map((stop) => (
                  <ReturnStopOtpCard
                    key={stop.id}
                    stop={stop}
                    loading={loadingStopId === stop.id}
                    onArriveReturn={(stopId) => void handleArriveReturn(stopId)}
                  />
                ))}
              </View>

              <View style={{ gap: spacing.sm }}>
                <Button
                  title={APP_STRINGS.returnOrder.refreshStatusButton}
                  variant="outline"
                  fullWidth
                  loading={ordersQuery.isRefetching}
                  onPress={handleRefresh}
                  leftIcon={
                    <Ionicons name="refresh" size={18} color={colors.text.primary} />
                  }
                />
                <Button
                  title={APP_STRINGS.returnOrder.backToOrdersButton}
                  variant="secondary"
                  fullWidth
                  onPress={() => router.replace('/(tabs)')}
                />
              </View>
            </>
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
  header: {
    borderBottomWidth: 1,
  },
  headerInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerStart: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
});
