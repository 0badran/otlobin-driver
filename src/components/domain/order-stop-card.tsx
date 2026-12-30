import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { NoticeBanner } from '@/components/ui/notice-banner';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import { useDriverStore } from '@/stores/driver-store';
import type { DriverOrderStop } from '@/types/api/driver';
import { formatDistanceMeters, formatPricePiasters } from '@/utils/formatters';

export interface OrderStopCardProps {
  stop: DriverOrderStop;
  arriving: boolean;
  onArrive: (stopId: number) => void;
}

export function OrderStopCard({ stop, arriving, onArrive }: OrderStopCardProps) {
  const { colors, radius, spacing } = useTheme();
  const revealedOtp = useDriverStore((s) => s.revealedPickupOtps[stop.id]);

  const isPickedUp = stop.status === 'picked_up';
  const isArrived = stop.status === 'driver_arrived';
  const isReadyToArrive = stop.status === 'accepted' || isArrived;
  const isCancelled =
    stop.status === 'rejected' ||
    stop.status === 'timed_out' ||
    stop.status === 'emergency_cancelled' ||
    stop.status === 'customer_cancelled';

  const statusTone = isPickedUp
    ? 'success'
    : isArrived
      ? 'primary'
      : isCancelled
        ? 'danger'
        : 'neutral';

  return (
    <Card tone="subtle" style={{ gap: spacing.md, padding: spacing.md }}>
      <View style={[styles.headerRow, { gap: spacing.sm }]}>
        <View style={[styles.storeInfo, { gap: spacing.xxs }]}>
          <View style={[styles.titleRow, { gap: spacing.xs + 2 }]}>
            <Ionicons name="storefront-outline" size={18} color={colors.brand.primary} />
            <ThemedText variant="title" numberOfLines={1} style={styles.flexShrink}>
              {stop.storeName}
            </ThemedText>
          </View>
          {stop.storeAddress ? (
            <ThemedText variant="bodySm" color="secondary">
              {stop.storeAddress}
            </ThemedText>
          ) : null}
        </View>

        <View style={[styles.codeWrap, { gap: spacing.xs }]}>
          <View
            style={[
              styles.codeBadge,
              {
                backgroundColor: colors.surface.raised,
                borderColor: colors.border.default,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xxs,
              },
            ]}>
            <ThemedText variant="monoSm" color="secondary" ltr>
              {stop.stopCode}
            </ThemedText>
          </View>
          <Badge
            label={APP_STRINGS.orders.stopStatus[stop.status]}
            tone={statusTone}
          />
        </View>
      </View>

      {stop.customerResolutionPending ? (
        <NoticeBanner
          tone="warning"
          message={APP_STRINGS.orders.customerResolutionPending}
        />
      ) : null}

      <View
        style={[
          styles.payRow,
          {
            borderTopColor: colors.border.default,
            paddingTop: spacing.sm,
          },
        ]}>
        <ThemedText variant="bodySm" color="secondary">
          {APP_STRINGS.orders.storePayLabel}
        </ThemedText>
        <ThemedText variant="monoMd" color="primary" tabularNums>
          {formatPricePiasters(stop.driverPayStorePiasters)}
        </ThemedText>
      </View>

      {revealedOtp && !isPickedUp && !isCancelled ? (
        <View
          style={[
            styles.otpBox,
            {
              backgroundColor: colors.surface.raised,
              borderColor: revealedOtp.isOutOfGeofence
                ? colors.status.warning
                : colors.brand.primary,
              borderRadius: radius.md,
              padding: spacing.md,
              gap: spacing.sm,
            },
          ]}>
          <View style={[styles.otpHeader, { gap: spacing.sm }]}>
            <Badge
              tone={revealedOtp.isOutOfGeofence ? 'warning' : 'success'}
              label={`${
                revealedOtp.isOutOfGeofence
                  ? APP_STRINGS.orders.outOfGeofencePrefix
                  : APP_STRINGS.orders.inGeofencePrefix
              } (${formatDistanceMeters(revealedOtp.distanceMeters)})`}
              icon={
                <Ionicons
                  name={revealedOtp.isOutOfGeofence ? 'warning' : 'checkmark-circle'}
                  size={14}
                  color={
                    revealedOtp.isOutOfGeofence
                      ? colors.status.onWarningSoft
                      : colors.status.onSuccessSoft
                  }
                />
              }
            />
            <ThemedText variant="bodySm" color="secondary">
              {APP_STRINGS.orders.pickupOtpTitle}
            </ThemedText>
          </View>

          <View
            style={[
              styles.otpValueWrap,
              {
                backgroundColor: colors.brand.primarySoft,
                borderRadius: radius.default,
                paddingVertical: spacing.sm,
                paddingHorizontal: spacing.md,
                gap: spacing.xxs,
              },
            ]}>
            <ThemedText variant="monoLg" color="onPrimarySoft" ltr>
              {revealedOtp.code}
            </ThemedText>
            <ThemedText variant="bodySm" color="onPrimarySoft">
              {APP_STRINGS.orders.pickupOtpHint}
            </ThemedText>
          </View>
        </View>
      ) : null}

      {isPickedUp ? (
        <View
          style={[
            styles.pickedUpRow,
            {
              backgroundColor: colors.status.successSoft,
              borderRadius: radius.md,
              paddingVertical: spacing.sm,
              paddingHorizontal: spacing.md,
              gap: spacing.xs + 2,
            },
          ]}>
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={colors.status.onSuccessSoft}
          />
          <ThemedText variant="label" color="onSuccessSoft">
            {APP_STRINGS.orders.pickedUpConfirmed}
          </ThemedText>
        </View>
      ) : isReadyToArrive ? (
        <Button
          title={
            isArrived && !revealedOtp
              ? APP_STRINGS.orders.reShowPickupOtpButton
              : APP_STRINGS.orders.arriveStoreButton
          }
          variant={revealedOtp ? 'outline' : 'primary'}
          loading={arriving}
          fullWidth
          onPress={() => onArrive(stop.id)}
          leftIcon={
            <Ionicons
              name="location-outline"
              size={18}
              color={revealedOtp ? colors.text.primary : colors.brand.onPrimary}
            />
          }
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  storeInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flexShrink: 1,
  },
  codeWrap: {
    alignItems: 'flex-end',
  },
  codeBadge: {
    borderWidth: 1,
  },
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
  },
  otpBox: {
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  otpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  otpValueWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickedUpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
