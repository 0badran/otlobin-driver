import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import { useDriverStore } from '@/stores/driver-store';
import { formatCoordinates } from '@/utils/formatters';

export interface GpsTelemetryStripProps {
  onActionPress?: () => void;
}

export function GpsTelemetryStrip({ onActionPress }: GpsTelemetryStripProps) {
  const { colors, radius, spacing } = useTheme();
  const gpsState = useDriverStore((s) => s.gpsState);

  const labelAndTone = (() => {
    switch (gpsState.status) {
      case 'permission_denied':
        return {
          text: APP_STRINGS.gps.permissionDenied,
          iconColor: colors.status.danger,
          showAction: APP_STRINGS.gps.enableAction,
          borderColor: colors.status.danger,
        };
      case 'out_of_coverage':
        return {
          text: APP_STRINGS.gps.outOfCoverage,
          iconColor: colors.status.warning,
          showAction: APP_STRINGS.gps.retryAction,
          borderColor: colors.status.warning,
        };
      case 'error':
        return {
          text: APP_STRINGS.gps.error,
          iconColor: colors.status.danger,
          showAction: APP_STRINGS.gps.retryAction,
          borderColor: colors.border.default,
        };
      case 'background':
        return {
          text: APP_STRINGS.gps.backgroundActive,
          iconColor: colors.brand.primary,
          showAction: null,
          borderColor: colors.border.default,
        };
      case 'starting':
        return {
          text: APP_STRINGS.gps.starting,
          iconColor: colors.text.muted,
          showAction: null,
          borderColor: colors.border.default,
        };
      default:
        return {
          text: APP_STRINGS.gps.liveTracking,
          iconColor: colors.brand.primary,
          showAction: null,
          borderColor: colors.border.default,
        };
    }
  })();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface.raised,
          borderColor: labelAndTone.borderColor,
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          gap: spacing.sm,
        },
      ]}>
      <View style={[styles.leftGroup, { gap: spacing.sm }]}>
        <Ionicons name="locate" size={18} color={labelAndTone.iconColor} />
        <ThemedText variant="bodySm" color="secondary" numberOfLines={1}>
          {labelAndTone.text}
        </ThemedText>
      </View>

      {labelAndTone.showAction && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          hitSlop={8}
          accessibilityRole="button"
          style={[
            styles.actionPill,
            {
              backgroundColor: colors.brand.primarySoft,
              borderRadius: radius.full,
              paddingHorizontal: spacing.sm + 2,
              paddingVertical: spacing.xxs + 1,
            },
          ]}>
          <ThemedText variant="small" color="onPrimarySoft">
            {labelAndTone.showAction}
          </ThemedText>
        </Pressable>
      ) : (
        <ThemedText variant="monoSm" color="primary" ltr tabularNums>
          {formatCoordinates(gpsState.coords?.lat, gpsState.coords?.lng)}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionPill: {
    borderCurve: 'continuous',
  },
});
