import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';

export type OrderTabKey = 'active' | 'returning';

export interface SegmentedOrderTabsProps {
  value: OrderTabKey;
  activeCount: number;
  returningCount: number;
  onChange: (next: OrderTabKey) => void;
}

export function SegmentedOrderTabs({
  value,
  activeCount,
  returningCount,
  onChange,
}: SegmentedOrderTabsProps) {
  const { colors, radius, spacing } = useTheme();

  const renderTab = (key: OrderTabKey, label: string, count: number) => {
    const selected = value === key;
    return (
      <Pressable
        key={key}
        onPress={() => onChange(key)}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        style={[
          styles.tab,
          {
            backgroundColor: selected ? colors.surface.raised : 'transparent',
            borderColor: selected ? colors.border.default : 'transparent',
            borderRadius: radius.sm,
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.sm,
          },
        ]}>
        <ThemedText
          variant="label"
          color={selected ? 'primary' : 'secondary'}
          numberOfLines={1}>
          {`${label} (${count})`}
        </ThemedText>
      </Pressable>
    );
  };

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.track,
        {
          backgroundColor: colors.surface.subtle,
          borderColor: colors.border.default,
          borderRadius: radius.md,
          padding: spacing.xs,
          gap: spacing.xs,
        },
      ]}>
      {renderTab('active', APP_STRINGS.orders.tabActive, activeCount)}
      {renderTab('returning', APP_STRINGS.orders.tabReturning, returningCount)}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
});
