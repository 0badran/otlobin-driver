import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { BrandDriverLogo } from '@/components/ui/brand-driver-logo';
import { APP_STRINGS } from '@/constants/strings';
import { useDriverProfile } from '@/hooks/fetch-hooks/use-driver-profile';
import { useTheme } from '@/hooks/use-theme';

export function DriverHeader() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data } = useDriverProfile();

  const isAvailable = data?.profile?.isAvailable ?? true;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface.raised,
          borderBottomColor: colors.border.default,
          paddingTop: Math.max(insets.top, spacing.sm),
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
        },
      ]}>
      <View style={[styles.inner, { gap: spacing.sm }]}>
        <BrandDriverLogo size="sm" />
        <Badge
          label={
            isAvailable
              ? APP_STRINGS.availability.available
              : APP_STRINGS.availability.unavailable
          }
          tone={isAvailable ? 'success' : 'neutral'}
          dot
          borderVisible
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
  },
  inner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
});
