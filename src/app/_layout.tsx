import '@/services/location/driver-location-task';

import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
  useFonts,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import { SourceCodePro_600SemiBold } from '@expo-google-fonts/source-code-pro';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { I18nManager, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { z } from 'zod';

import { AnimatedSplashOverlay } from '@/components/ui/animated-splash-overlay';
import { FeedbackHost } from '@/components/ui/feedback-host';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { RealtimeProvider } from '@/contexts/realtime-context';
import { useActiveOrders } from '@/hooks/fetch-hooks/use-driver-orders';
import { useDriverLocationTracking } from '@/hooks/use-driver-location-tracking';
import { useTheme } from '@/hooks/use-theme';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 0, fade: false });
z.config(z.locales.ar());

if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

const navigationLightTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.brand.primary,
    background: colors.surface.default,
    card: colors.surface.raised,
    text: colors.text.primary,
    border: colors.border.default,
    notification: colors.status.danger,
  },
};

function DriverLocationBootstrap() {
  const { data } = useActiveOrders();
  const hasActiveOrders = (data?.orders?.length ?? 0) > 0;
  useDriverLocationTracking(hasActiveOrders);
  return null;
}

function AppNavigator() {
  const { isHydrated, isAuthenticated, suspendedInfo } = useAuth();
  const currentTheme = useTheme();

  const [fontsLoaded, fontError] = useFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
    SourceCodePro_600SemiBold,
  });
  const [splashDone, setSplashDone] = useState(false);

  const fontsReady = fontsLoaded || Boolean(fontError);
  const isAppReady = fontsReady && isHydrated;

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(currentTheme.colors.surface.default);
  }, [currentTheme.colors.surface.default]);

  const handleSplashReadyToReveal = useCallback(() => {
    void SplashScreen.hideAsync();
  }, []);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  const isSuspended = Boolean(suspendedInfo);

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: currentTheme.colors.surface.default },
      ]}>
      <StatusBar style="dark" />
      {isAppReady && isAuthenticated && !isSuspended ? <DriverLocationBootstrap /> : null}
      {isAppReady ? (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: currentTheme.colors.surface.default },
          }}>
          <Stack.Protected guard={isSuspended}>
            <Stack.Screen name="banned" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={!isAuthenticated && !isSuspended}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={isAuthenticated && !isSuspended}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="return-order/[id]" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      ) : null}
      {!splashDone ? (
        <AnimatedSplashOverlay
          isAppReady={isAppReady}
          fontsReady={fontsReady}
          onReadyToReveal={handleSplashReadyToReveal}
          onFinish={handleSplashFinish}
        />
      ) : null}
      <FeedbackHost />
    </View>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 20 * 1000,
          },
        },
      })
  );

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RealtimeProvider>
            <ThemeProvider value={navigationLightTheme}>
              <AppNavigator />
            </ThemeProvider>
          </RealtimeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    direction: 'rtl',
  },
});
