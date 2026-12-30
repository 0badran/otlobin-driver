import { Platform } from 'react-native';

import { palette } from '@/theme/palette';

/**
 * Tier 2 — Semantic Color Tokens.
 * Convention: `colors.[category].[role]`
 */
export const colors = {
  surface: {
    default: palette.surface,
    raised: palette.surfaceLowest,
    subtle: palette.surfaceLow,
    sunken: palette.surfaceContainer,
    high: palette.surfaceHigh,
    inverse: palette.inverseSurface,
    overlay: palette.inverseSurface,
  },
  brand: {
    primary: palette.brandEmerald,
    primaryPressed: palette.brandEmeraldPressed,
    onPrimary: palette.onPrimary,
    primarySoft: palette.primaryContainer,
    onPrimarySoft: palette.onPrimaryContainer,
    secondary: palette.secondary,
    secondaryPressed: palette.secondaryPressed,
    onSecondary: palette.onSecondary,
    secondarySoft: palette.secondaryContainer,
    onSecondaryContainer: palette.onSecondaryContainer,
  },
  brandMark: {
    crimson: palette.brandCrimson,
    gold: palette.brandGold,
    emerald: palette.brandEmerald,
  },
  text: {
    primary: palette.onSurface,
    secondary: palette.onSurfaceVariant,
    muted: palette.outline,
    disabled: palette.disabledText,
    inverse: palette.inverseOnSurface,
    link: palette.secondary,
  },
  border: {
    default: palette.outlineVariant,
    subtle: palette.surfaceContainer,
    strong: palette.outline,
    focus: palette.brandEmerald,
  },
  status: {
    success: palette.success,
    onSuccess: palette.onSuccess,
    successSoft: palette.successContainer,
    onSuccessSoft: palette.onSuccessContainer,
    warning: palette.warning,
    onWarning: palette.onWarning,
    warningSoft: palette.warningContainer,
    onWarningSoft: palette.onWarningContainer,
    danger: palette.error,
    onDanger: palette.onError,
    dangerSoft: palette.errorContainer,
    onDangerSoft: palette.onErrorContainer,
    info: palette.secondary,
    onInfo: palette.onSecondary,
    infoSoft: palette.secondaryContainer,
    onInfoSoft: palette.onSecondaryContainer,
  },
} as const;

export type ThemeColors = typeof colors;

/**
 * Tier 3 — Typography, Scale & Layout Tokens.
 */
export const fontFamily = {
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  bold: 'IBMPlexSansArabic_700Bold',
  mono: 'SourceCodePro_600SemiBold',
} as const;

export const typography = {
  displayLg: {
    fontFamily: fontFamily.bold,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  display: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: 24,
    lineHeight: 32,
  },
  h2: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    lineHeight: 28,
  },
  titleLg: {
    fontFamily: fontFamily.bold,
    fontSize: 18,
    lineHeight: 26,
  },
  title: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 22,
  },
  bodyMedium: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 22,
  },
  bodySm: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  labelLg: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
  },
  label: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  small: {
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
  monoLg: {
    fontFamily: fontFamily.mono,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
  monoMd: {
    fontFamily: fontFamily.mono,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    fontFamily: fontFamily.mono,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
} as const;

export type TypographyVariant = keyof typeof typography;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  xs: 4,
  sm: 6,
  default: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const shadows = {
  none: 'none',
  sm: '0 1px 2px rgba(15, 23, 42, 0.05)',
  md: '0 4px 10px rgba(15, 23, 42, 0.07)',
  lg: '0 8px 20px rgba(15, 23, 42, 0.12)',
} as const;

export const layout = {
  tabletBreakpoint: 600,
  desktopBreakpoint: 1024,
  maxContentWidth: 480,
  bottomTabInset: Platform.select({ ios: 50, android: 72, default: 64 }),
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

export const theme = {
  colors,
  fontFamily,
  typography,
  spacing,
  radius,
  shadows,
  layout,
} as const;

export type AppTheme = typeof theme;
