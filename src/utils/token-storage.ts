import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { StaffUser } from '@/types/api/driver';

const KEYS = {
  accessToken: 'otlobin_driver_access_token',
  refreshToken: 'otlobin_driver_refresh_token',
  pushToken: 'otlobin_driver_registered_push_token',
  user: 'otlobin_driver_user',
  soundEnabled: 'otlobin_driver_sound_enabled',
} as const;

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
    return;
  }
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    // Best-effort persistence
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
    return null;
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
    return;
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Best-effort cleanup
  }
}

export const tokenStorage = {
  async getTokens(): Promise<{ accessToken: string | null; refreshToken: string | null }> {
    const [accessToken, refreshToken] = await Promise.all([
      getItem(KEYS.accessToken),
      getItem(KEYS.refreshToken),
    ]);
    return { accessToken, refreshToken };
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      setItem(KEYS.accessToken, accessToken),
      setItem(KEYS.refreshToken, refreshToken),
    ]);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([deleteItem(KEYS.accessToken), deleteItem(KEYS.refreshToken)]);
  },

  async getUser(): Promise<StaffUser | null> {
    const raw = await getItem(KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StaffUser;
    } catch {
      return null;
    }
  },

  async setUser(user: StaffUser | null): Promise<void> {
    if (!user) {
      await deleteItem(KEYS.user);
      return;
    }
    await setItem(KEYS.user, JSON.stringify(user));
  },

  async getPushToken(): Promise<string | null> {
    return getItem(KEYS.pushToken);
  },

  async setPushToken(token: string | null): Promise<void> {
    if (!token) {
      await deleteItem(KEYS.pushToken);
      return;
    }
    await setItem(KEYS.pushToken, token);
  },

  async getSoundEnabled(): Promise<boolean> {
    const raw = await getItem(KEYS.soundEnabled);
    if (raw === null) return true;
    return raw !== 'false';
  },

  async setSoundEnabled(enabled: boolean): Promise<void> {
    await setItem(KEYS.soundEnabled, enabled ? 'true' : 'false');
  },
};
