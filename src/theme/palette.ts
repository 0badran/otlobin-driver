/**
 * Tier 1 — Primitive Color Palette for Otlob-In Driver.
 * Raw hex values live strictly in this file.
 * Always consume semantic tokens from `@/theme/tokens` via `useTheme()`.
 */
export const palette = {
  // Brand Emerald Identity
  brandEmerald: '#059669',
  brandEmeraldPressed: '#047857',
  onPrimary: '#000000',
  primaryContainer: '#D1FAE5',
  onPrimaryContainer: '#064E3B',

  secondary: '#0F766E',
  secondaryPressed: '#115E59',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#CCFBF1',
  onSecondaryContainer: '#134E4A',

  // Brand Wordmark & Basket Accents
  brandCrimson: '#C8102E',
  brandGold: '#FFB800',

  // Cool Slate Surfaces & Ink
  surface: '#F8FAFC',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F1F5F9',
  surfaceContainer: '#E2E8F0',
  surfaceHigh: '#CBD5E1',
  onSurface: '#0F172A',
  onSurfaceVariant: '#475569',
  outline: '#64748B',
  outlineVariant: '#CBD5E1',
  disabledText: '#94A3B8',
  inverseSurface: '#0F172A',
  inverseOnSurface: '#F8FAFC',

  // Semantic Statuses
  success: '#16A34A',
  onSuccess: '#272727',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#14532D',

  warning: '#D97706',
  onWarning: '#2A2A2A',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',

  error: '#DC2626',
  onError: '#FFFFFF',
  errorContainer: '#FEE2E2',
  onErrorContainer: '#7F1D1D',
} as const;
