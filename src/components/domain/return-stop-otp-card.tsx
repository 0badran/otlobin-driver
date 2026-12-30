import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import { useDriverStore } from '@/stores/driver-store';
import type { DriverOrderStop } from '@/types/api/driver';
import { formatDistanceMeters, formatPricePiasters } from '@/utils/formatters';

export interface ReturnStopOtpCardProps {
  stop: DriverOrderStop;
  loading: boolean;
  onArriveReturn: (stopId: number) => void;
}

export function ReturnStopOtpCard({
  stop,
  loading,
  onArriveReturn,
}: ReturnStopOtpCardProps) {
  const { colors, radius, spacing } = useTheme();
  const revealedOtp = useDriverStore((s) => s.revealedReturnOtps[stop.id]);
  const isReturned = stop.status === 'returned';

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={[styles.header, { gap: spacing.sm }]}>
        <View style={styles.flex1}>
          <View style={[styles.titleRow, { gap: spacing.xs + 2 }]}>
            <Ionicons name="storefront-outline" size={18} color={colors.brand.primary} />
            <ThemedText variant="titleLg" numberOfLines={1} style={styles.flexShrink}>
              {stop.storeName}
            </ThemedText>
          </View>
          {stop.storeAddress ? (
            <ThemedText variant="bodySm" color="secondary">
              {stop.storeAddress}
            </ThemedText>
          ) : null}
        </View>

        <View
          style={[
            styles.codeBadge,
            {
              backgroundColor: colors.surface.subtle,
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
      </View>

      <View
        style={[
          styles.amountRow,
          {
            borderTopColor: colors.border.default,
            paddingTop: spacing.sm,
          },
        ]}>
        <ThemedText variant="bodySm" color="secondary">
          {APP_STRINGS.returnOrder.refundFromStoreLabel}
        </ThemedText>
        <ThemedText variant="monoMd" color="primary" tabularNums>
          {formatPricePiasters(stop.driverPayStorePiasters)}
        </ThemedText>
      </View>

      {isReturned ? (
        <View
          style={[
            styles.returnedBox,
            {
              backgroundColor: colors.status.successSoft,
              borderRadius: radius.md,
              padding: spacing.md,
              gap: spacing.xs + 2,
            },
          ]}>
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={colors.status.onSuccessSoft}
          />
          <ThemedText variant="label" color="onSuccessSoft">
            {APP_STRINGS.returnOrder.returnedConfirmed}
          </ThemedText>
        </View>
      ) : (
        <>
          {revealedOtp ? (
            <View
              style={[
                styles.otpBox,
                {
                  backgroundColor: colors.surface.subtle,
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
                  {APP_STRINGS.returnOrder.returnOtpLabel}
                </ThemedText>
              </View>

              <View
                style={[
                  styles.otpValueBox,
                  {
                    backgroundColor: colors.brand.primarySoft,
                    borderRadius: radius.default,
                    paddingVertical: spacing.md,
                    paddingHorizontal: spacing.md,
                    gap: spacing.xs,
                  },
                ]}>
                <ThemedText variant="monoLg" color="onPrimarySoft" ltr>
                  {revealedOtp.code}
                </ThemedText>
                <ThemedText variant="bodySm" color="onPrimarySoft" style={styles.centerText}>
                  {APP_STRINGS.returnOrder.returnOtpHint}
                </ThemedText>
              </View>
            </View>
          ) : null}

          <Button
            title={
              revealedOtp
                ? APP_STRINGS.returnOrder.reShowReturnOtpButton
                : APP_STRINGS.returnOrder.arriveReturnButton
            }
            variant={revealedOtp ? 'outline' : 'primary'}
            loading={loading}
            fullWidth
            onPress={() => onArriveReturn(stop.id)}
            leftIcon={
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={revealedOtp ? colors.text.primary : colors.brand.onPrimary}
              />
            }
          />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
  flexShrink: {
    flexShrink: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeBadge: {
    borderWidth: 1,
  },
  amountRow: {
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
  otpValueBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
});
