import { create } from 'zustand';

import type { SuspendedAccountInfo } from '@/services/api/client';
import type { FailDeliveryReason, StaffUser, TokenPair } from '@/types/api/driver';
import { tokenStorage } from '@/utils/token-storage';

export interface RevealedOtpEntry {
  code: string;
  distanceMeters: number;
  isOutOfGeofence: boolean;
}

export interface FailDeliverySummary {
  reason: FailDeliveryReason;
  deliveryFeePaidByCustomer: boolean;
  addedDebtPiasters: number;
  customerAutoBanned: boolean;
  note?: string;
}

export type GpsTrackingStatus =
  | 'idle'
  | 'starting'
  | 'foreground'
  | 'background'
  | 'permission_denied'
  | 'out_of_coverage'
  | 'error';

export interface GpsState {
  coords: { lat: number; lng: number } | null;
  lastSyncedAt: string | null;
  status: GpsTrackingStatus;
}

export interface DriverStoreState {
  isHydrated: boolean;
  isAuthenticated: boolean;
  user: StaffUser | null;
  suspendedInfo: SuspendedAccountInfo | null;
  orderAlertSoundEnabled: boolean;
  revealedPickupOtps: Record<number, RevealedOtpEntry>;
  revealedReturnOtps: Record<number, RevealedOtpEntry>;
  failDeliverySummaries: Record<number, FailDeliverySummary>;
  gpsState: GpsState;

  hydrate: () => Promise<void>;
  signIn: (tokens: TokenPair, user: StaffUser) => Promise<void>;
  clearSession: () => Promise<void>;
  setSuspendedInfo: (info: SuspendedAccountInfo | null) => void;
  setOrderAlertSoundEnabled: (enabled: boolean) => Promise<void>;
  setRevealedPickupOtp: (stopId: number, entry: RevealedOtpEntry) => void;
  clearRevealedPickupOtp: (stopId: number) => void;
  setRevealedReturnOtp: (stopId: number, entry: RevealedOtpEntry) => void;
  clearRevealedReturnOtp: (stopId: number) => void;
  setFailDeliverySummary: (orderId: number, summary: FailDeliverySummary) => void;
  setGpsCoords: (coords: { lat: number; lng: number }, syncedAt?: string) => void;
  setGpsStatus: (status: GpsTrackingStatus) => void;
}

const INITIAL_GPS: GpsState = {
  coords: null,
  lastSyncedAt: null,
  status: 'idle',
};

export const useDriverStore = create<DriverStoreState>((set) => ({
  isHydrated: false,
  isAuthenticated: false,
  user: null,
  suspendedInfo: null,
  orderAlertSoundEnabled: true,
  revealedPickupOtps: {},
  revealedReturnOtps: {},
  failDeliverySummaries: {},
  gpsState: INITIAL_GPS,

  hydrate: async () => {
    const [{ accessToken, refreshToken }, user, soundEnabled] = await Promise.all([
      tokenStorage.getTokens(),
      tokenStorage.getUser(),
      tokenStorage.getSoundEnabled(),
    ]);

    set({
      isAuthenticated: Boolean(accessToken && refreshToken),
      user,
      orderAlertSoundEnabled: soundEnabled,
      isHydrated: true,
    });
  },

  signIn: async (tokens, user) => {
    await Promise.all([
      tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken),
      tokenStorage.setUser(user),
    ]);
    set({
      isAuthenticated: true,
      user,
      suspendedInfo: null,
    });
  },

  clearSession: async () => {
    await Promise.all([tokenStorage.clearTokens(), tokenStorage.setUser(null)]);
    set({
      isAuthenticated: false,
      user: null,
      revealedPickupOtps: {},
      revealedReturnOtps: {},
      failDeliverySummaries: {},
      gpsState: INITIAL_GPS,
    });
  },

  setSuspendedInfo: (info) => {
    set({ suspendedInfo: info });
  },

  setOrderAlertSoundEnabled: async (enabled) => {
    set({ orderAlertSoundEnabled: enabled });
    await tokenStorage.setSoundEnabled(enabled);
  },

  setRevealedPickupOtp: (stopId, entry) =>
    set((state) => ({
      revealedPickupOtps: {
        ...state.revealedPickupOtps,
        [stopId]: entry,
      },
    })),

  clearRevealedPickupOtp: (stopId) =>
    set((state) => {
      if (!(stopId in state.revealedPickupOtps)) return state;
      const next = { ...state.revealedPickupOtps };
      delete next[stopId];
      return { revealedPickupOtps: next };
    }),

  setRevealedReturnOtp: (stopId, entry) =>
    set((state) => ({
      revealedReturnOtps: {
        ...state.revealedReturnOtps,
        [stopId]: entry,
      },
    })),

  clearRevealedReturnOtp: (stopId) =>
    set((state) => {
      if (!(stopId in state.revealedReturnOtps)) return state;
      const next = { ...state.revealedReturnOtps };
      delete next[stopId];
      return { revealedReturnOtps: next };
    }),

  setFailDeliverySummary: (orderId, summary) =>
    set((state) => ({
      failDeliverySummaries: {
        ...state.failDeliverySummaries,
        [orderId]: summary,
      },
    })),

  setGpsCoords: (coords, syncedAt) =>
    set((state) => ({
      gpsState: {
        ...state.gpsState,
        coords,
        lastSyncedAt: syncedAt ?? state.gpsState.lastSyncedAt,
      },
    })),

  setGpsStatus: (status) =>
    set((state) => ({
      gpsState: {
        ...state.gpsState,
        status,
      },
    })),
}));
