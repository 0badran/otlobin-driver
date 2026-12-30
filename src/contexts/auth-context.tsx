import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useEffect } from 'react';

import { APP_STRINGS } from '@/constants/strings';
import { stopAllDriverLocationTracking } from '@/hooks/use-driver-location-tracking';
import { authApi } from '@/services/api/auth.api';
import {
  setOnAccountSuspendedListener,
  setOnAuthExpiredListener,
} from '@/services/api/client';
import {
  deactivateRegisteredPushToken,
  syncAppBadgeCount,
} from '@/services/notifications/push-service';
import { disconnectDriverSocket } from '@/services/realtime/socket-client';
import { useDriverStore } from '@/stores/driver-store';
import { showToast } from '@/stores/feedback-store';
import type { StaffUser, TokenPair } from '@/types/api/driver';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const hydrate = useDriverStore((s) => s.hydrate);
  const storeClearSession = useDriverStore((s) => s.clearSession);
  const setSuspendedInfo = useDriverStore((s) => s.setSuspendedInfo);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setOnAuthExpiredListener(() => {
      void stopAllDriverLocationTracking();
      void syncAppBadgeCount(0);
      disconnectDriverSocket();
      void storeClearSession().then(() => {
        queryClient.clear();
        showToast({
          message: APP_STRINGS.auth.sessionExpiredToast,
          tone: 'warning',
          durationMs: 4000,
        });
      });
    });

    setOnAccountSuspendedListener((info) => {
      void stopAllDriverLocationTracking();
      void syncAppBadgeCount(0);
      disconnectDriverSocket();
      void storeClearSession().then(() => {
        queryClient.clear();
        setSuspendedInfo(info);
      });
    });

    return () => {
      setOnAuthExpiredListener(null);
      setOnAccountSuspendedListener(null);
    };
  }, [queryClient, setSuspendedInfo, storeClearSession]);

  return <>{children}</>;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const isHydrated = useDriverStore((s) => s.isHydrated);
  const isAuthenticated = useDriverStore((s) => s.isAuthenticated);
  const user = useDriverStore((s) => s.user);
  const suspendedInfo = useDriverStore((s) => s.suspendedInfo);
  const storeSignIn = useDriverStore((s) => s.signIn);
  const storeClearSession = useDriverStore((s) => s.clearSession);
  const setSuspendedInfo = useDriverStore((s) => s.setSuspendedInfo);

  const signIn = useCallback(
    async (tokens: TokenPair, nextUser: StaffUser) => {
      await storeSignIn(tokens, nextUser);
      await queryClient.invalidateQueries();
    },
    [queryClient, storeSignIn]
  );

  const signOut = useCallback(async () => {
    await stopAllDriverLocationTracking();
    await deactivateRegisteredPushToken();
    void syncAppBadgeCount(0);
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if server logout fails
    }
    disconnectDriverSocket();
    await storeClearSession();
    queryClient.clear();
  }, [queryClient, storeClearSession]);

  const clearSession = useCallback(async () => {
    await stopAllDriverLocationTracking();
    void syncAppBadgeCount(0);
    disconnectDriverSocket();
    await storeClearSession();
    queryClient.clear();
  }, [queryClient, storeClearSession]);

  return {
    isHydrated,
    isAuthenticated,
    user,
    suspendedInfo,
    setSuspendedInfo,
    signIn,
    signOut,
    clearSession,
  };
}
