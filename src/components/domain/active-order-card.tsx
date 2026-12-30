import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { FailDeliverySheet } from '@/components/domain/fail-delivery-sheet';
import { OrderStopCard } from '@/components/domain/order-stop-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import type { FailDeliveryFormValues } from '@/schemas/forms';
import type { DriverActiveOrder } from '@/types/api/driver';
import {
  formatAddressSnapshot,
  formatPricePiasters,
  formatTimeArabic,
} from '@/utils/formatters';

export interface ActiveOrderCardProps {
  order: DriverActiveOrder;
  arrivingStopId: number | null;
  delivering: boolean;
  failing: boolean;
  onArriveStop: (stopId: number) => void;
  onDeliver: (order: DriverActiveOrder) => void;
  onFailDelivery: (order: DriverActiveOrder, values: FailDeliveryFormValues) => void;
}

export function ActiveOrderCard({
  order,
  arrivingStopId,
  delivering,
  failing,
  onArriveStop,
  onDeliver,
  onFailDelivery,
}: ActiveOrderCardProps) {
  const { colors, radius, spacing } = useTheme();
  const [showFailSheet, setShowFailSheet] = useState(false);

  const sortedStops = [...order.stops].sort(
    (a, b) => a.sequenceOrder - b.sequenceOrder
  );

  const deliveryFeeTotal =
    order.baseDeliveryFeePiasters + order.extraStopsFeePiasters;

  const canDeliver =
    order.status === 'out_for_delivery' ||
    (order.pickupProgress.totalStops > 0 &&
      order.pickupProgress.pickedUpStops >= order.pickupProgress.totalStops);

  const customerPhone = order.customer?.phone ?? order.addressSnapshot.phone;

  const handleCallCustomer = () => {
    if (!customerPhone) return;
    void Linking.openURL(`tel:${customerPhone}`);
  };

  const handleOpenMaps = () => {
    const { lat, lng } = order.addressSnapshot;
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${lat},${lng}`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    void Linking.openURL(url);
  };

  const statusTone =
    order.status === 'out_for_delivery'
      ? 'success'
      : order.status === 'in_pickup' || order.status === 'driver_assigned'
        ? 'primary'
        : order.status === 'returning'
          ? 'warning'
          : 'neutral';

  return (
    <Card style={{ gap: spacing.md }}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border.default,
            paddingBottom: spacing.md,
            gap: spacing.sm,
          },
        ]}>
        <View style={[styles.headerMeta, { gap: spacing.xs }]}>
          <View style={[styles.headerBadges, { gap: spacing.sm }]}>
            <ThemedText variant="monoMd" color="primary" ltr tabularNums>
              {`#${order.orderNumber}`}
            </ThemedText>
            <Badge
              label={APP_STRINGS.orders.orderStatus[order.status]}
              tone={statusTone}
            />
          </View>
          <ThemedText variant="bodySm" color="secondary">
            {`${APP_STRINGS.orders.progressLabel} ${order.pickupProgress.pickedUpStops} / ${order.pickupProgress.totalStops} ${APP_STRINGS.orders.stopsUnit}`}
            {order.estimatedDeliveryAt
              ? ` • ${APP_STRINGS.orders.expectedDeliveryPrefix} ${formatTimeArabic(order.estimatedDeliveryAt)}`
              : ''}
          </ThemedText>
        </View>

        <View style={styles.collectionBox}>
          <ThemedText variant="bodySm" color="secondary">
            {APP_STRINGS.orders.collectionLabel}
          </ThemedText>
          <ThemedText variant="monoMd" color="primary" tabularNums>
            {formatPricePiasters(order.totalCustomerDuePiasters)}
          </ThemedText>
        </View>
      </View>

      {/* Store Stops */}
      <View style={{ gap: spacing.sm }}>
        {sortedStops.map((stop) => (
          <OrderStopCard
            key={stop.id}
            stop={stop}
            arriving={arrivingStopId === stop.id}
            onArrive={onArriveStop}
          />
        ))}
      </View>

      {/* Customer & Delivery Address */}
      <View
        style={[
          styles.section,
          {
            borderTopColor: colors.border.default,
            paddingTop: spacing.md,
            gap: spacing.sm,
          },
        ]}>
        <View style={[styles.customerRow, { gap: spacing.sm }]}>
          <View style={[styles.customerInfo, { gap: spacing.sm }]}>
            <Ionicons name="person-outline" size={20} color={colors.text.secondary} />
            <View style={{ gap: 2, flex: 1 }}>
              <ThemedText variant="title" numberOfLines={1}>
                {order.customer?.name ?? order.addressSnapshot.label}
              </ThemedText>
              {customerPhone ? (
                <ThemedText variant="monoSm" color="secondary" ltr tabularNums>
                  {customerPhone}
                </ThemedText>
              ) : null}
            </View>
          </View>

          {customerPhone ? (
            <Pressable
              onPress={handleCallCustomer}
              accessibilityRole="button"
              accessibilityLabel={`${APP_STRINGS.orders.callCustomerLabel} ${order.customer?.name ?? ''}`}
              style={({ pressed }) => [
                styles.iconActionBtn,
                {
                  backgroundColor: pressed
                    ? colors.surface.sunken
                    : colors.surface.subtle,
                  borderColor: colors.border.default,
                  borderRadius: radius.md,
                },
              ]}>
              <Ionicons name="call-outline" size={20} color={colors.text.primary} />
            </Pressable>
          ) : null}
        </View>

        <View
          style={[
            styles.addressBox,
            {
              backgroundColor: colors.surface.subtle,
              borderRadius: radius.default,
              padding: spacing.md,
              gap: spacing.sm,
            },
          ]}>
          <View style={[styles.addressRow, { gap: spacing.sm }]}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.text.secondary}
              style={styles.addressIcon}
            />
            <ThemedText variant="bodySm" color="primary" style={styles.flex1}>
              {formatAddressSnapshot(order.addressSnapshot)}
            </ThemedText>
          </View>

          <Pressable
            onPress={handleOpenMaps}
            accessibilityRole="button"
            style={[
              styles.mapsBtn,
              {
                backgroundColor: colors.surface.raised,
                borderColor: colors.border.default,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs + 2,
                gap: spacing.xs,
              },
            ]}>
            <Ionicons name="navigate-outline" size={16} color={colors.brand.secondary} />
            <ThemedText variant="small" color="link">
              {APP_STRINGS.orders.openInMaps}
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* COD Financial Breakdown */}
      <View
        style={[
          styles.section,
          {
            borderTopColor: colors.border.default,
            paddingTop: spacing.md,
            gap: spacing.xs + 2,
          },
        ]}>
        <View style={styles.summaryRow}>
          <ThemedText variant="bodySm" color="secondary">
            {APP_STRINGS.orders.subtotalLabel}
          </ThemedText>
          <ThemedText variant="monoSm" color="secondary" tabularNums>
            {formatPricePiasters(order.subtotalPiasters)}
          </ThemedText>
        </View>

        <View style={styles.summaryRow}>
          <ThemedText variant="bodySm" color="secondary">
            {APP_STRINGS.orders.deliveryFeeLabel}
          </ThemedText>
          <ThemedText variant="monoSm" color="secondary" tabularNums>
            {formatPricePiasters(order.baseDeliveryFeePiasters)}
          </ThemedText>
        </View>

        {order.extraStopsFeePiasters > 0 ? (
          <View style={styles.summaryRow}>
            <ThemedText variant="bodySm" color="secondary">
              {APP_STRINGS.orders.extraStopsFeeLabel}
            </ThemedText>
            <ThemedText variant="monoSm" color="secondary" tabularNums>
              {formatPricePiasters(order.extraStopsFeePiasters)}
            </ThemedText>
          </View>
        ) : null}

        {order.appliedDebtPiasters > 0 ? (
          <View style={styles.summaryRow}>
            <ThemedText variant="bodySm" color="secondary">
              {APP_STRINGS.orders.appliedDebtLabel}
            </ThemedText>
            <ThemedText variant="monoSm" color="secondary" tabularNums>
              {formatPricePiasters(order.appliedDebtPiasters)}
            </ThemedText>
          </View>
        ) : null}

        <View
          style={[
            styles.totalRow,
            {
              borderTopColor: colors.border.default,
              paddingTop: spacing.xs + 2,
            },
          ]}>
          <ThemedText variant="label" color="primary">
            {APP_STRINGS.orders.totalDueLabel}
          </ThemedText>
          <ThemedText variant="monoMd" color="primary" tabularNums>
            {formatPricePiasters(order.totalCustomerDuePiasters)}
          </ThemedText>
        </View>
      </View>

      {/* Delivery Actions Footer */}
      <View style={{ gap: spacing.sm, paddingTop: spacing.xs }}>
        {!canDeliver ? (
          <ThemedText variant="bodySm" color="muted" style={styles.centerText}>
            {APP_STRINGS.orders.deliverHintPickupFirst}
          </ThemedText>
        ) : null}

        <Button
          title={`${APP_STRINGS.orders.deliverButtonPrefix} ${formatPricePiasters(order.totalCustomerDuePiasters)}`}
          variant="primary"
          disabled={!canDeliver}
          loading={delivering}
          fullWidth
          onPress={() => onDeliver(order)}
          leftIcon={
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={colors.brand.onPrimary}
            />
          }
        />

        <Button
          title={APP_STRINGS.orders.failToggleButton}
          variant="dangerSoft"
          size="sm"
          fullWidth
          onPress={() => setShowFailSheet((prev) => !prev)}
          leftIcon={
            <Ionicons
              name="close-circle-outline"
              size={18}
              color={colors.status.onDangerSoft}
            />
          }
        />
      </View>

      {showFailSheet ? (
        <FailDeliverySheet
          deliveryFeePiasters={deliveryFeeTotal}
          submitting={failing}
          onSubmit={(values) => onFailDelivery(order, values)}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  headerMeta: {
    flex: 1,
  },
  headerBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  collectionBox: {
    alignItems: 'flex-end',
  },
  section: {
    borderTopWidth: 1,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconActionBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderCurve: 'continuous',
  },
  addressBox: {
    borderCurve: 'continuous',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressIcon: {
    marginTop: 2,
  },
  mapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
  },
  flex1: {
    flex: 1,
  },
  centerText: {
    textAlign: 'center',
  },
});
