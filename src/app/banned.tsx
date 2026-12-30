import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { BrandDriverLogo } from '@/components/ui/brand-driver-logo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { NoticeBanner } from '@/components/ui/notice-banner';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { DISPATCH_PHONE } from '@/services/api/client';

export default function DriverBannedScreen() {
  const { colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { suspendedInfo, setSuspendedInfo } = useAuth();

  const handleCallDispatch = () => {
    void Linking.openURL(`tel:${DISPATCH_PHONE}`);
  };

  const handleBackToLogin = () => {
    setSuspendedInfo(null);
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.surface.default }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Math.max(insets.top + spacing.lg, spacing.xl),
          paddingBottom: Math.max(insets.bottom + spacing.lg, spacing.xl),
          paddingHorizontal: spacing.lg,
          gap: spacing.xl,
        },
      ]}>
      <View style={styles.inner}>
        <View style={[styles.brandWrap, { marginBottom: spacing.lg }]}>
          <BrandDriverLogo size="md" />
        </View>

        <Card style={{ gap: spacing.lg, padding: spacing.xl }}>
          <View style={[styles.topBlock, { gap: spacing.md }]}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: colors.status.dangerSoft,
                  borderRadius: radius.full,
                },
              ]}>
              <Ionicons
                name="shield-outline"
                size={28}
                color={colors.status.onDangerSoft}
              />
            </View>

            <View style={[styles.titlesWrap, { gap: spacing.xs }]}>
              <Badge label={APP_STRINGS.banned.badge} tone="danger" />
              <ThemedText variant="h2" style={styles.centerText}>
                {APP_STRINGS.banned.title}
              </ThemedText>
              <ThemedText variant="body" color="secondary" style={styles.centerText}>
                {suspendedInfo?.message || APP_STRINGS.banned.description}
              </ThemedText>
            </View>
          </View>

          {suspendedInfo?.code ? (
            <View
              style={[
                styles.codeRow,
                {
                  backgroundColor: colors.surface.subtle,
                  borderColor: colors.border.default,
                  borderRadius: radius.md,
                  padding: spacing.md,
                },
              ]}>
              <ThemedText variant="bodySm" color="secondary">
                {APP_STRINGS.banned.codeLabel}
              </ThemedText>
              <ThemedText variant="monoSm" color="danger" ltr>
                {suspendedInfo.code}
              </ThemedText>
            </View>
          ) : null}

          <NoticeBanner tone="warning" message={APP_STRINGS.banned.note} />

          <View style={{ gap: spacing.sm }}>
            <Button
              title={APP_STRINGS.banned.callDispatch}
              variant="primary"
              fullWidth
              onPress={handleCallDispatch}
              leftIcon={
                <Ionicons
                  name="headset-outline"
                  size={18}
                  color={colors.brand.onPrimary}
                />
              }
            />
            <Button
              title={APP_STRINGS.banned.backToLogin}
              variant="secondary"
              fullWidth
              onPress={handleBackToLogin}
              leftIcon={
                <Ionicons
                  name="log-out-outline"
                  size={18}
                  color={colors.text.primary}
                />
              }
            />
          </View>
        </Card>

        <ThemedText
          variant="bodySm"
          color="secondary"
          style={[styles.centerText, { marginTop: spacing.lg }]}>
          {APP_STRINGS.banned.footer}
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  inner: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  brandWrap: {
    alignItems: 'center',
  },
  topBlock: {
    alignItems: 'center',
  },
  titlesWrap: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  centerText: {
    textAlign: 'center',
  },
});
