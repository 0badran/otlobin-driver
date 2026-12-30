import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { APP_STRINGS } from '@/constants/strings';
import {
  DRIVER_LOCATION_TASK,
  postDriverLocationSample,
  stopDriverLocationUpdates,
} from '@/services/location/driver-location-task';
import { useDriverStore } from '@/stores/driver-store';
import { palette } from '@/theme/palette';

let activeForegroundSub: Location.LocationSubscription | null = null;

export async function stopAllDriverLocationTracking(): Promise<void> {
  if (activeForegroundSub) {
    activeForegroundSub.remove();
    activeForegroundSub = null;
  }
  await stopDriverLocationUpdates();
}

export async function getCurrentCoordinatesOrThrow(): Promise<{
  lat: number;
  lng: number;
}> {
  const { status } = await Location.getForegroundPermissionsAsync();
  let finalStatus = status;
  if (finalStatus !== 'granted') {
    const requested = await Location.requestForegroundPermissionsAsync();
    finalStatus = requested.status;
  }

  if (finalStatus !== 'granted') {
    useDriverStore.getState().setGpsStatus('permission_denied');
    throw new Error(APP_STRINGS.gps.locationRequiredError);
  }

  try {
    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    const coords = {
      lat: current.coords.latitude,
      lng: current.coords.longitude,
    };
    useDriverStore.getState().setGpsCoords(coords);
    return coords;
  } catch {
    const fallback = useDriverStore.getState().gpsState.coords;
    if (fallback) {
      return fallback;
    }
    throw new Error(APP_STRINGS.gps.locationRequiredError);
  }
}

export function useDriverLocationTracking(hasActiveOrders: boolean) {
  const isAuthenticated = useDriverStore((s) => s.isAuthenticated);
  const setGpsCoords = useDriverStore((s) => s.setGpsCoords);
  const setGpsStatus = useDriverStore((s) => s.setGpsStatus);
  const bgAttemptedRef = useRef(false);

  const startTracking = useCallback(async () => {
    if (!isAuthenticated) return;

    setGpsStatus('starting');

    try {
      const existing = await Location.getForegroundPermissionsAsync();
      let fgStatus = existing.status;
      if (fgStatus !== 'granted') {
        const requested = await Location.requestForegroundPermissionsAsync();
        fgStatus = requested.status;
      }

      if (fgStatus !== 'granted') {
        setGpsStatus('permission_denied');
        return;
      }

      try {
        const initial = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const coords = {
          lat: initial.coords.latitude,
          lng: initial.coords.longitude,
        };
        setGpsCoords(coords);
        setGpsStatus('foreground');
        void postDriverLocationSample(coords, { force: true });
      } catch {
        // Initial fix failed; watcher may still emit
      }

      if (activeForegroundSub) {
        activeForegroundSub.remove();
        activeForegroundSub = null;
      }

      activeForegroundSub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10_000,
          distanceInterval: 15,
        },
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          void postDriverLocationSample(coords).then((posted) => {
            if (posted) {
              const currentStatus = useDriverStore.getState().gpsState.status;
              if (currentStatus !== 'background') {
                setGpsStatus('foreground');
              }
            }
          });
        }
      );
    } catch {
      setGpsStatus('error');
    }
  }, [isAuthenticated, setGpsCoords, setGpsStatus]);

  useEffect(() => {
    if (!isAuthenticated) {
      bgAttemptedRef.current = false;
      void stopAllDriverLocationTracking();
      return;
    }

    void startTracking();

    return () => {
      if (activeForegroundSub) {
        activeForegroundSub.remove();
        activeForegroundSub = null;
      }
    };
  }, [isAuthenticated, startTracking]);

  useEffect(() => {
    if (!isAuthenticated || !hasActiveOrders) return;
    if (Platform.OS === 'web') return;
    if (Constants.appOwnership === 'expo') return;
    if (bgAttemptedRef.current) return;

    bgAttemptedRef.current = true;

    const enableBackground = async () => {
      try {
        const fg = await Location.getForegroundPermissionsAsync();
        if (fg.status !== 'granted') return;

        const existingBg = await Location.getBackgroundPermissionsAsync();
        let bgStatus = existingBg.status;
        if (bgStatus !== 'granted') {
          const reqBg = await Location.requestBackgroundPermissionsAsync();
          bgStatus = reqBg.status;
        }

        if (bgStatus !== 'granted') return;

        const alreadyStarted =
          await Location.hasStartedLocationUpdatesAsync(DRIVER_LOCATION_TASK);
        if (!alreadyStarted) {
          await Location.startLocationUpdatesAsync(DRIVER_LOCATION_TASK, {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 15,
            deferredUpdatesInterval: 10_000,
            showsBackgroundLocationIndicator: true,
            foregroundService: {
              notificationTitle: APP_STRINGS.gps.notificationTitle,
              notificationBody: APP_STRINGS.gps.notificationBody,
              notificationColor: palette.brandEmerald,
            },
          });
        }
        setGpsStatus('background');
      } catch {
        // Stay on foreground tracking gracefully if background updates are unavailable
      }
    };

    void enableBackground();
  }, [hasActiveOrders, isAuthenticated, setGpsStatus]);

  return {
    retryLocationPermission: startTracking,
  };
}
