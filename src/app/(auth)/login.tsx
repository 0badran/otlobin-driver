import { zodResolver } from '@hookform/resolvers/zod';
import * as Device from 'expo-device';
import React from 'react';
import { useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandDriverLogo } from '@/components/ui/brand-driver-logo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormTextField } from '@/components/ui/form-text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useAuth } from '@/contexts/auth-context';
import { useDriverLogin } from '@/hooks/fetch-hooks/use-auth-mutations';
import { useTheme } from '@/hooks/use-theme';
import { loginSchema, type LoginFormValues } from '@/schemas/forms';
import { showToast } from '@/stores/feedback-store';
import { ApiClientError, getArabicErrorMessage } from '@/utils/api-errors';

export default function DriverLoginScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { signIn, setSuspendedInfo } = useAuth();
  const loginMutation = useDriverLogin();

  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    const deviceLabel =
      Device.deviceName ?? Device.modelName ?? Platform.OS;

    try {
      const response = await loginMutation.mutateAsync({
        phone: values.phone,
        password: values.password,
        deviceLabel,
      });

      if (response.user.role !== 'driver') {
        showToast({
          message: APP_STRINGS.auth.roleMismatchError,
          tone: 'danger',
          durationMs: 4000,
        });
        return;
      }

      await signIn(
        {
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        },
        response.user
      );
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'ACCOUNT_INACTIVE') {
        setSuspendedInfo({
          code: err.code,
          message: getArabicErrorMessage(err),
        });
        return;
      }

      showToast({
        message: getArabicErrorMessage(err),
        tone: 'danger',
        durationMs: 4000,
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex1, { backgroundColor: colors.surface.default }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + spacing.xxl, spacing.xxxl),
            paddingBottom: Math.max(insets.bottom + spacing.xl, spacing.xl),
            paddingHorizontal: spacing.lg,
            gap: spacing.xl,
          },
        ]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          <View style={[styles.brandHeader, { gap: spacing.md }]}>
            <BrandDriverLogo size="lg" />
            <ThemedText variant="body" color="secondary">
              {APP_STRINGS.auth.loginSubtitle}
            </ThemedText>
          </View>

          <Card style={{ gap: spacing.md, marginTop: spacing.xl }}>
            <FormTextField
              control={control}
              name="phone"
              label={APP_STRINGS.auth.phoneLabel}
              placeholder={APP_STRINGS.auth.phonePlaceholder}
              helperText={APP_STRINGS.auth.phoneHelper}
              icon="call-outline"
              keyboardType="phone-pad"
              autoComplete="tel"
              ltr
              mono
            />

            <FormTextField
              control={control}
              name="password"
              label={APP_STRINGS.auth.passwordLabel}
              placeholder={APP_STRINGS.auth.passwordPlaceholder}
              icon="lock-closed-outline"
              isPassword
              autoComplete="password"
              autoCapitalize="none"
            />

            <Button
              title={APP_STRINGS.auth.loginButton}
              variant="primary"
              fullWidth
              loading={loginMutation.isPending}
              onPress={() => void handleSubmit(onSubmit)()}
              style={{ marginTop: spacing.sm }}
            />
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  brandHeader: {
    alignItems: 'flex-start',
  },
});
