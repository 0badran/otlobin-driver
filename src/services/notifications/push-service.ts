import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import {
  AndroidAudioContentType,
  AndroidAudioUsage,
  AndroidImportance,
  AndroidNotificationVisibility,
} from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import { authApi } from '@/services/api/auth.api';
import { useDriverStore } from '@/stores/driver-store';
import { colors } from '@/theme/tokens';
import type { DevicePlatform } from '@/types/api/driver';
import { tokenStorage } from '@/utils/token-storage';

export const DRIVER_ORDERS_CHANNEL_ID = 'driver-orders';
export const DRIVER_ORDERS_SILENT_CHANNEL_ID = 'driver-orders-silent';
export const ORDER_ALERT_SOUND_FILE = 'new_order.wav';

export type NotificationPermissionState =
  | 'checking'
  | 'registered'
  | 'local_only'
  | 'denied'
  | 'unsupported'
  | 'error';

export interface PushRegistrationResult {
  status: NotificationPermissionState;
  token: string | null;
  canAskAgain?: boolean;
  reason?: string;
}

let registeredToken: string | null = null;
let inFlightRegistration: Promise<PushRegistrationResult> | null = null;

function resolvePlatform(): DevicePlatform {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'web') return 'web';
  return 'android';
}

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound:
        Platform.OS === 'android'
          ? true
          : useDriverStore.getState().orderAlertSoundEnabled,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureAndroidNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(DRIVER_ORDERS_CHANNEL_ID, {
    name: 'طلبات التوصيل',
    importance: AndroidImportance.MAX,
    sound: ORDER_ALERT_SOUND_FILE,
    enableVibrate: true,
    vibrationPattern: [0, 300, 180, 300],
    enableLights: true,
    lightColor: colors.brand.primary,
    showBadge: true,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
    audioAttributes: {
      usage: AndroidAudioUsage.NOTIFICATION_RINGTONE,
      contentType: AndroidAudioContentType.SONIFICATION,
    },
  });

  await Notifications.setNotificationChannelAsync(DRIVER_ORDERS_SILENT_CHANNEL_ID, {
    name: 'تنبيهات التوصيل الصامتة',
    importance: AndroidImportance.HIGH,
    sound: null,
    enableVibrate: false,
    showBadge: true,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
  });
}

async function runRegistration(options?: {
  promptIfNeeded?: boolean;
}): Promise<PushRegistrationResult> {
  const promptIfNeeded = options?.promptIfNeeded ?? true;

  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return { status: 'unsupported', token: null };
    }
    try {
      let permission = window.Notification.permission;
      if (permission === 'default' && promptIfNeeded) {
        permission = await window.Notification.requestPermission();
      }
      if (permission === 'granted') {
        return { status: 'local_only', token: null, canAskAgain: false };
      }
      return {
        status: 'denied',
        token: null,
        canAskAgain: permission === 'default',
      };
    } catch (err) {
      return { status: 'unsupported', token: null, reason: String(err) };
    }
  }

  try {
    await ensureAndroidNotificationChannels();

    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing.status;
    let canAskAgain = existing.canAskAgain;

    if (finalStatus !== 'granted' && promptIfNeeded && canAskAgain) {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
      canAskAgain = requested.canAskAgain;
    }

    if (finalStatus !== 'granted') {
      return { status: 'denied', token: null, canAskAgain };
    }

    if (!Device.isDevice) {
      return { status: 'local_only', token: null };
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

    let tokenValue: string | null = null;
    try {
      const tokenResult = await Notifications.getDevicePushTokenAsync().catch((deviceErr) => {
        if (projectId) {
          return Notifications.getExpoPushTokenAsync({ projectId });
        }
        throw deviceErr;
      });
      tokenValue =
        tokenResult && typeof tokenResult.data === 'string' ? tokenResult.data : null;
    } catch (tokenErr) {
      return { status: 'local_only', token: null, reason: String(tokenErr) };
    }

    if (!tokenValue) {
      return { status: 'local_only', token: null };
    }

    try {
      await authApi.registerDeviceToken({
        token: tokenValue,
        platform: resolvePlatform(),
      });
      registeredToken = tokenValue;
      await tokenStorage.setPushToken(tokenValue);
      return { status: 'registered', token: tokenValue };
    } catch (apiErr) {
      return { status: 'local_only', token: null, reason: String(apiErr) };
    }
  } catch (err) {
    return { status: 'error', token: null, reason: String(err) };
  }
}

export async function registerPushTokenForSession(options?: {
  promptIfNeeded?: boolean;
}): Promise<PushRegistrationResult> {
  if (inFlightRegistration) {
    return inFlightRegistration;
  }
  const promise = runRegistration(options).finally(() => {
    inFlightRegistration = null;
  });
  inFlightRegistration = promise;
  return promise;
}

export async function deactivateRegisteredPushToken(): Promise<void> {
  const tokenToDeactivate = registeredToken ?? (await tokenStorage.getPushToken());
  registeredToken = null;
  await tokenStorage.setPushToken(null);
  if (!tokenToDeactivate) return;

  try {
    await authApi.deactivateDeviceToken({ token: tokenToDeactivate });
  } catch {
    // Best-effort cleanup during logout
  }
}

export async function openSystemNotificationSettings(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Linking.openSettings();
  } catch {
    // Ignore unsupported platforms
  }
}

export async function syncAppBadgeCount(count: number): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.setBadgeCountAsync(Math.max(0, count));
  } catch {
    // Best-effort badge update
  }
}
