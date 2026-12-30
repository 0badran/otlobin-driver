import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { useTheme } from '@/hooks/use-theme';

export type NoticeTone = 'info' | 'warning' | 'danger' | 'success';

export interface NoticeBannerProps {
  title?: string;
  message: string;
  tone?: NoticeTone;
  actionLabel?: string;
  onAction?: () => void;
}

export function NoticeBanner({
  title,
  message,
  tone = 'warning',
  actionLabel,
  onAction,
}: NoticeBannerProps) {
  const { colors, radius, spacing } = useTheme();

  const visuals = (() => {
    switch (tone) {
      case 'success':
        return {
          bg: colors.status.successSoft,
          fg: colors.status.onSuccessSoft,
          icon: 'checkmark-circle-outline' as const,
        };
      case 'danger':
        return {
          bg: colors.status.dangerSoft,
          fg: colors.status.onDangerSoft,
          icon: 'alert-circle-outline' as const,
        };
      case 'info':
        return {
          bg: colors.brand.secondarySoft,
          fg: colors.brand.onSecondaryContainer,
          icon: 'information-circle-outline' as const,
        };
      default:
        return {
          bg: colors.status.warningSoft,
          fg: colors.status.onWarningSoft,
          icon: 'warning-outline' as const,
        };
    }
  })();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: visuals.bg,
          borderColor: colors.border.default,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
        },
      ]}>
      <Ionicons name={visuals.icon} size={20} color={visuals.fg} style={styles.icon} />
      <View style={[styles.textWrap, { gap: spacing.xxs }]}>
        {title ? (
          <ThemedText variant="label" style={{ color: visuals.fg }}>
            {title}
          </ThemedText>
        ) : null}
        <ThemedText variant="bodySm" style={{ color: visuals.fg }}>
          {message}
        </ThemedText>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            hitSlop={6}
            accessibilityRole="button"
            style={styles.actionWrap}>
            <ThemedText
              variant="small"
              style={{ color: visuals.fg, textDecorationLine: 'underline' }}>
              {actionLabel}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  icon: {
    marginTop: 2,
  },
  textWrap: {
    flex: 1,
  },
  actionWrap: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
});
