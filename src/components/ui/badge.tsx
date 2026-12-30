import React from 'react';
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { useTheme } from '@/hooks/use-theme';

export type BadgeTone =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  icon?: React.ReactNode;
  borderVisible?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  label,
  tone = 'neutral',
  dot = false,
  icon,
  borderVisible = false,
  style,
}: BadgeProps) {
  const { colors, radius, spacing } = useTheme();

  const palette = (() => {
    switch (tone) {
      case 'primary':
        return {
          bg: colors.brand.primarySoft,
          fg: colors.brand.onPrimarySoft,
          dot: colors.brand.primary,
          border: colors.border.default,
        };
      case 'secondary':
        return {
          bg: colors.brand.secondarySoft,
          fg: colors.brand.onSecondaryContainer,
          dot: colors.brand.secondary,
          border: colors.border.default,
        };
      case 'success':
        return {
          bg: colors.status.successSoft,
          fg: colors.status.onSuccessSoft,
          dot: colors.brand.primary,
          border: colors.border.default,
        };
      case 'warning':
        return {
          bg: colors.status.warningSoft,
          fg: colors.status.onWarningSoft,
          dot: colors.status.warning,
          border: colors.border.default,
        };
      case 'danger':
        return {
          bg: colors.status.dangerSoft,
          fg: colors.status.onDangerSoft,
          dot: colors.status.danger,
          border: colors.status.danger,
        };
      default:
        return {
          bg: colors.surface.subtle,
          fg: colors.text.secondary,
          dot: colors.text.muted,
          border: colors.border.default,
        };
    }
  })();

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: palette.bg,
          borderColor: borderVisible ? palette.border : 'transparent',
          borderWidth: borderVisible ? 1 : 0,
          borderRadius: radius.full,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: spacing.xs,
          gap: spacing.xs + 2,
        },
        style,
      ]}>
      {dot ? (
        <View
          style={[
            styles.dot,
            { backgroundColor: palette.dot, borderRadius: radius.full },
          ]}
        />
      ) : null}
      {icon}
      <ThemedText variant="small" style={{ color: palette.fg }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  dot: {
    width: 8,
    height: 8,
  },
});
