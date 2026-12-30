import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';

export function LoadingStateCard({ message }: { message?: string }) {
  const { colors, spacing } = useTheme();
  return (
    <Card style={[styles.centerCard, { gap: spacing.md, paddingVertical: spacing.xxl }]}>
      <ActivityIndicator size="large" color={colors.brand.primary} />
      <ThemedText variant="body" color="secondary" style={styles.centerText}>
        {message ?? APP_STRINGS.common.loading}
      </ThemedText>
    </Card>
  );
}

export function ErrorStateCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Card style={[styles.centerCard, { gap: spacing.md, padding: spacing.xl }]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: colors.status.dangerSoft, borderRadius: radius.full },
        ]}>
        <Ionicons name="alert-circle-outline" size={26} color={colors.status.onDangerSoft} />
      </View>
      <ThemedText variant="body" color="secondary" style={styles.centerText}>
        {message}
      </ThemedText>
      {onRetry ? (
        <Button
          title={APP_STRINGS.common.retry}
          variant="outline"
          size="sm"
          onPress={onRetry}
          leftIcon={<Ionicons name="refresh" size={16} color={colors.text.primary} />}
        />
      ) : null}
    </Card>
  );
}

export function EmptyStateCard({
  icon,
  title,
  description,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Card style={[styles.centerCard, { gap: spacing.md, padding: spacing.xl }]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: colors.brand.primarySoft, borderRadius: radius.full },
        ]}>
        <Ionicons name={icon} size={24} color={colors.brand.onPrimarySoft} />
      </View>
      <View style={{ gap: spacing.xs }}>
        <ThemedText variant="titleLg" style={styles.centerText}>
          {title}
        </ThemedText>
        <ThemedText variant="body" color="secondary" style={styles.centerText}>
          {description}
        </ThemedText>
      </View>
      {children}
    </Card>
  );
}

export function OrderCardSkeleton() {
  const { colors, radius, spacing } = useTheme();
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={[styles.skelRow, { justifyContent: 'space-between' }]}>
        <View
          style={{
            width: '45%',
            height: 20,
            borderRadius: radius.sm,
            backgroundColor: colors.surface.sunken,
          }}
        />
        <View
          style={{
            width: '25%',
            height: 20,
            borderRadius: radius.sm,
            backgroundColor: colors.surface.sunken,
          }}
        />
      </View>
      <View
        style={{
          width: '100%',
          height: 112,
          borderRadius: radius.md,
          backgroundColor: colors.surface.subtle,
        }}
      />
      <View
        style={{
          width: '100%',
          height: 48,
          borderRadius: radius.md,
          backgroundColor: colors.surface.sunken,
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  centerCard: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  skelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
