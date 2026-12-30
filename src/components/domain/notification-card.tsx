import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import type { NotificationItem } from '@/types/api/driver';
import { formatNotificationTimestamp } from '@/utils/formatters';

function getNotificationMeta(type: string): {
  label: string;
  tone: BadgeTone;
  icon: keyof typeof Ionicons.glyphMap;
} {
  const lower = type.toLowerCase();
  if (lower.includes('assigned')) {
    return {
      label: APP_STRINGS.notifications.typeLabels.assigned,
      tone: 'primary',
      icon: 'cube-outline',
    };
  }
  if (lower.includes('return')) {
    return {
      label: APP_STRINGS.notifications.typeLabels.return,
      tone: 'warning',
      icon: 'return-up-back-outline',
    };
  }
  if (lower.includes('cancel')) {
    return {
      label: APP_STRINGS.notifications.typeLabels.cancelled,
      tone: 'danger',
      icon: 'close-circle-outline',
    };
  }
  if (lower.includes('deliver')) {
    return {
      label: APP_STRINGS.notifications.typeLabels.delivered,
      tone: 'success',
      icon: 'checkmark-circle-outline',
    };
  }
  if (lower.includes('commission')) {
    return {
      label: APP_STRINGS.notifications.typeLabels.commission,
      tone: 'secondary',
      icon: 'cash-outline',
    };
  }
  return {
    label: APP_STRINGS.notifications.typeLabels.default,
    tone: 'neutral',
    icon: 'notifications-outline',
  };
}

export interface NotificationCardProps {
  notification: NotificationItem;
  onPress: (item: NotificationItem) => void;
}

export function NotificationCard({ notification, onPress }: NotificationCardProps) {
  const { colors, radius, spacing } = useTheme();
  const isUnread = notification.readAt === null;
  const meta = getNotificationMeta(notification.type);

  return (
    <Pressable
      onPress={() => onPress(notification)}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surface.subtle : colors.surface.raised,
          borderColor: isUnread ? colors.border.focus : colors.border.default,
          borderRadius: radius.lg,
          padding: spacing.lg,
          gap: spacing.md,
        },
      ]}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: isUnread
              ? colors.brand.primarySoft
              : colors.surface.subtle,
            borderRadius: radius.md,
          },
        ]}>
        <Ionicons
          name={meta.icon}
          size={20}
          color={isUnread ? colors.brand.onPrimarySoft : colors.text.secondary}
        />
      </View>

      <View style={[styles.content, { gap: spacing.xs }]}>
        <View style={styles.topRow}>
          <Badge label={meta.label} tone={isUnread ? meta.tone : 'neutral'} />
          {isUnread ? (
            <View
              accessibilityLabel={APP_STRINGS.notifications.unreadLabel}
              style={[
                styles.unreadDot,
                {
                  backgroundColor: colors.brand.primary,
                  borderRadius: radius.full,
                },
              ]}
            />
          ) : null}
        </View>

        <ThemedText variant="body" color="primary">
          {notification.body}
        </ThemedText>

        <ThemedText variant="bodySm" color="secondary">
          {formatNotificationTimestamp(notification.createdAt)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unreadDot: {
    width: 10,
    height: 10,
  },
});
