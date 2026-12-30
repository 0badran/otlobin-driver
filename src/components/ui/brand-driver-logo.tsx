import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';

import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';

const MASK_REVEAL = 'white';
const MASK_CONCEAL = 'black';

export interface BrandDriverLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandDriverLogo({ size = 'md' }: BrandDriverLogoProps) {
  const { colors, fontFamily, spacing } = useTheme();

  const metrics = (() => {
    switch (size) {
      case 'sm':
        return { iconW: 38, iconH: 30, fontSize: 17, lineHeight: 24 };
      case 'lg':
        return { iconW: 54, iconH: 42, fontSize: 24, lineHeight: 34 };
      default:
        return { iconW: 46, iconH: 36, fontSize: 20, lineHeight: 28 };
    }
  })();

  return (
    <View style={[styles.row, { gap: spacing.xs + 2 }]}>
      <Svg
        width={metrics.iconW}
        height={metrics.iconH}
        viewBox="86 118 338 232">
        <Defs>
          <Mask id="drvBasketMask" x="-100" y="-100" width="700" height="700" maskUnits="userSpaceOnUse">
            <Rect x="-100" y="-100" width="700" height="700" fill={MASK_REVEAL} />
            <Path
              d="M256 124c14 0 24 10 24 24v66c0 14-10 24-24 24s-24-10-24-24v-66c0-14 10-24 24-24z"
              fill={MASK_CONCEAL}
            />
            <Path
              d="M286 294c-10-32 4-76 38-98"
              fill="none"
              stroke={MASK_CONCEAL}
              strokeWidth={14}
              strokeLinecap="round"
            />
          </Mask>
          <Mask id="drvLeafMask" x="-100" y="-100" width="700" height="700" maskUnits="userSpaceOnUse">
            <Rect x="-100" y="-100" width="700" height="700" fill={MASK_REVEAL} />
            <Path
              d="M282 280c12-38 42-68 86-88"
              fill="none"
              stroke={MASK_CONCEAL}
              strokeWidth={7}
              strokeLinecap="round"
            />
          </Mask>
        </Defs>

        <G fill={colors.brandMark.gold}>
          <Path d="M180 184c-8-14-2-26 10-28 12-2 22 8 24 22l2 10h-32l-4-4z" />
          <Path d="M184 156l-10-12 8-4 8 12 4-14 8 2-4 14 10-8 4 6-14 10z" />
          <Path d="M222 188c0-12 8-20 18-18 6 1 10 6 12 12 2-6 8-10 14-8 8 2 10 10 8 18h-52z" />
        </G>
        <Path
          d="M148 198h216c10 0 16 8 16 16 0 8-6 14-14 15l-24 84c-4 14-16 23-30 23H200c-14 0-26-9-30-23l-24-84c-8-1-14-7-14-15 0-8 6-16 16-16z"
          fill={colors.brandMark.crimson}
          mask="url(#drvBasketMask)"
        />
        <Path
          d="M286 286c-14-42 10-92 54-114 26-13 52-18 72-36 8 36 4 76-20 100-22 22-56 26-84 30-10 2-18 10-22 20z"
          fill={colors.brandMark.gold}
          mask="url(#drvLeafMask)"
        />
        <Rect
          x={242}
          y={130}
          width={28}
          height={98}
          rx={14}
          fill={colors.brand.primary}
        />
        <G fill={colors.brandMark.gold}>
          <Rect x={92} y={232} width={26} height={12} rx={6} />
          <Rect x={128} y={232} width={90} height={12} rx={6} />
          <Rect x={148} y={256} width={94} height={12} rx={6} />
          <Rect x={124} y={280} width={26} height={12} rx={6} />
          <Rect x={160} y={280} width={60} height={12} rx={6} />
        </G>
      </Svg>

      <ThemedText
        style={{
          fontFamily: fontFamily.bold,
          fontSize: metrics.fontSize,
          lineHeight: metrics.lineHeight,
          includeFontPadding: false,
        }}>
        <ThemedText
          style={{
            fontFamily: fontFamily.bold,
            fontSize: metrics.fontSize,
            lineHeight: metrics.lineHeight,
            color: colors.brandMark.crimson,
          }}>
          {APP_STRINGS.brandWordFirst}
        </ThemedText>
        {' '}
        <ThemedText
          style={{
            fontFamily: fontFamily.bold,
            fontSize: metrics.fontSize,
            lineHeight: metrics.lineHeight,
            color: colors.brandMark.gold,
          }}>
          {APP_STRINGS.brandWordSecond}
        </ThemedText>
        <ThemedText
          style={{
            fontFamily: fontFamily.bold,
            fontSize: metrics.fontSize,
            lineHeight: metrics.lineHeight,
            color: colors.brand.primary,
          }}>
          {` - ${APP_STRINGS.driverBadge}`}
        </ThemedText>
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    direction: 'rtl',
  },
});
