import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

import { driverApi } from '@/services/api/driver.api';
import { useDriverStore } from '@/stores/driver-store';
import { ApiClientError } from '@/utils/api-errors';
import { tokenStorage } from '@/utils/token-storage';

export const DRIVER_LOCATION_TASK = 'otlobin-driver-background-location';

const MIN_POST_INTERVAL_MS = 10_000;
const MIN_MOVE_METERS = 15;

let lastPostAt = 0;
let lastPostCoords: { lat: number; lng: number } | null = null;

function approxDistanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function postDriverLocationSample(
  coords: { lat: number; lng: number },
  options?: { force?: boolean }
): Promise<boolean> {
  const now = Date.now();
  const elapsed = now - lastPostAt;
  const moved = lastPostCoords ? approxDistanceMeters(lastPostCoords, coords) : Infinity;

  if (!options?.force && elapsed < MIN_POST_INTERVAL_MS && moved < MIN_MOVE_METERS) {
    return false;
  }

  const { accessToken } = await tokenStorage.getTokens();
  if (!accessToken) {
    return false;
  }

  useDriverStore.getState().setGpsCoords(coords);

  try {
    await driverApi.updateLocation(coords);
    lastPostAt = now;
    lastPostCoords = coords;
    useDriverStore.getState().setGpsCoords(coords, new Date().toISOString());
    return true;
  } catch (err) {
    if (err instanceof ApiClientError && err.code === 'LOCATION_OUT_OF_SUPPORT') {
      useDriverStore.getState().setGpsStatus('out_of_coverage');
    } else if (
      err instanceof ApiClientError &&
      (err.code === 'TOKEN_REVOKED' ||
        err.code === 'SESSION_INVALIDATED' ||
        err.code === 'ACCOUNT_INACTIVE')
    ) {
      await stopDriverLocationUpdates();
    } else {
      useDriverStore.getState().setGpsStatus('error');
    }
    return false;
  }
}

export async function stopDriverLocationUpdates(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const isStarted = await Location.hasStartedLocationUpdatesAsync(DRIVER_LOCATION_TASK);
    if (isStarted) {
      await Location.stopLocationUpdatesAsync(DRIVER_LOCATION_TASK);
    }
  } catch {
    // Task not registered or running on unsupported runtime
  }
}

if (Platform.OS !== 'web') {
  TaskManager.defineTask(DRIVER_LOCATION_TASK, async ({ data, error }) => {
    if (error) {
      useDriverStore.getState().setGpsStatus('error');
      return;
    }

    const { accessToken } = await tokenStorage.getTokens();
    if (!accessToken) {
      await stopDriverLocationUpdates();
      return;
    }

    const payload = data as { locations?: Location.LocationObject[] } | undefined;
    const latest = payload?.locations?.[payload.locations.length - 1];
    if (!latest?.coords) {
      return;
    }

    const coords = {
      lat: latest.coords.latitude,
      lng: latest.coords.longitude,
    };

    const posted = await postDriverLocationSample(coords);
    if (posted) {
      useDriverStore.getState().setGpsStatus('background');
    }
  });
}
