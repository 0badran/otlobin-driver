import { StyleSheet, Text, type TextProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { TypographyVariant } from '@/theme/tokens';

export type TextColorRole =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'disabled'
  | 'inverse'
  | 'link'
  | 'onPrimary'
  | 'onPrimarySoft'
  | 'onSecondary'
  | 'onSecondaryContainer'
  | 'success'
  | 'onSuccessSoft'
  | 'warning'
  | 'onWarningSoft'
  | 'danger'
  | 'onDangerSoft'
  | 'info';

export interface ThemedTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColorRole;
  tabularNums?: boolean;
  ltr?: boolean;
}

export function ThemedText({
  variant = 'body',
  color = 'primary',
  tabularNums = false,
  ltr = false,
  style,
  ...rest
}: ThemedTextProps) {
  const { colors, typography } = useTheme();

  const resolvedColor = (() => {
    switch (color) {
      case 'onPrimary':
        return colors.brand.onPrimary;
      case 'onPrimarySoft':
        return colors.brand.onPrimarySoft;
      case 'onSecondary':
        return colors.brand.onSecondary;
      case 'onSecondaryContainer':
        return colors.brand.onSecondaryContainer;
      case 'success':
        return colors.status.success;
      case 'onSuccessSoft':
        return colors.status.onSuccessSoft;
      case 'warning':
        return colors.status.warning;
      case 'onWarningSoft':
        return colors.status.onWarningSoft;
      case 'danger':
        return colors.status.danger;
      case 'onDangerSoft':
        return colors.status.onDangerSoft;
      case 'info':
        return colors.status.info;
      default:
        return colors.text[color];
    }
  })();

  const isMono = variant === 'monoLg' || variant === 'monoMd' || variant === 'monoSm';

  return (
    <Text
      style={[
        ltr || isMono ? styles.ltrText : styles.rtlText,
        typography[variant],
        tabularNums ? styles.tabular : null,
        { color: resolvedColor },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  rtlText: {
    writingDirection: 'rtl',
    textAlign: 'left',
  },
  ltrText: {
    writingDirection: 'ltr',
    textAlign: 'left',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
