import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export interface CardProps extends ViewProps {
  tone?: 'raised' | 'subtle';
  padded?: boolean;
  borderColor?: string;
}

export function Card({
  tone = 'raised',
  padded = true,
  borderColor,
  style,
  ...rest
}: CardProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor:
            tone === 'subtle' ? colors.surface.subtle : colors.surface.raised,
          borderColor: borderColor ?? colors.border.default,
          borderRadius: tone === 'subtle' ? radius.md : radius.lg,
          padding: padded ? spacing.lg : 0,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderCurve: 'continuous',
  },
});
