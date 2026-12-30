import * as Notifications from 'expo-notifications';
import { Platform, Vibration } from 'react-native';

import {
  DRIVER_ORDERS_CHANNEL_ID,
  DRIVER_ORDERS_SILENT_CHANNEL_ID,
  ORDER_ALERT_SOUND_FILE,
} from '@/services/notifications/push-service';
import { useDriverStore } from '@/stores/driver-store';

const DEDUP_TTL_MS = 15_000;
const recentAlertMap = new Map<string, number>();

let webAudioCtx: AudioContext | null = null;

export interface OrderAlertOptions {
  dedupKey?: string;
  title: string;
  body: string;
  event: string;
  parentOrderId?: number;
  urgent?: boolean;
  forceSystemNotification?: boolean;
  onPress?: () => void;
}

export function markAlertSeen(dedupKey: string): boolean {
  const now = Date.now();
  for (const [key, seenAt] of recentAlertMap.entries()) {
    if (now - seenAt > DEDUP_TTL_MS) {
      recentAlertMap.delete(key);
    }
  }
  const previous = recentAlertMap.get(dedupKey);
  if (previous !== undefined && now - previous <= DEDUP_TTL_MS) {
    return false;
  }
  recentAlertMap.set(dedupKey, now);
  return true;
}

function getWebAudioContext(): AudioContext | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!webAudioCtx || webAudioCtx.state === 'closed') {
      webAudioCtx = new AudioCtx();
    }
    if (webAudioCtx.state === 'suspended') {
      void webAudioCtx.resume().catch(() => undefined);
    }
    return webAudioCtx;
  } catch {
    return null;
  }
}

function playWebOrderChime(urgent: boolean): void {
  const ctx = getWebAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const scheduleTone = (
      freq: number,
      startOffset: number,
      duration: number,
      peakGain: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (urgent) {
      scheduleTone(880, 0, 0.18, 0.28);
      scheduleTone(1174.66, 0.22, 0.34, 0.28);
    } else {
      scheduleTone(880, 0, 0.2, 0.16);
    }
  } catch {
    // Autoplay or audio API restricted
  }
}

function showWebBrowserNotification(
  title: string,
  body: string,
  onPress?: () => void,
  force = false
): void {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    window.Notification.permission !== 'granted'
  ) {
    return;
  }

  const isHidden = typeof document !== 'undefined' && document.hidden;
  if (!force && !isHidden) {
    return;
  }

  try {
    const notif = new window.Notification(title, {
      body,
      dir: 'rtl',
      lang: 'ar',
    });
    notif.onclick = () => {
      window.focus();
      notif.close();
      onPress?.();
    };
  } catch {
    // Browser blocked notification creation
  }
}

export async function triggerOrderAlert(options: OrderAlertOptions): Promise<boolean> {
  if (options.dedupKey && !markAlertSeen(options.dedupKey)) {
    return false;
  }

  const soundEnabled = useDriverStore.getState().orderAlertSoundEnabled;

  if (Platform.OS === 'web') {
    if (soundEnabled) {
      playWebOrderChime(Boolean(options.urgent));
    }
    showWebBrowserNotification(
      options.title,
      options.body,
      options.onPress,
      Boolean(options.forceSystemNotification)
    );
    return true;
  }

  if (soundEnabled && options.urgent) {
    try {
      Vibration.vibrate([0, 300, 150, 300]);
    } catch {
      // Ignore vibration failures
    }
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        sound: soundEnabled ? ORDER_ALERT_SOUND_FILE : false,
        priority: options.urgent
          ? Notifications.AndroidNotificationPriority.MAX
          : Notifications.AndroidNotificationPriority.HIGH,
        ...(Platform.OS === 'ios'
          ? { interruptionLevel: options.urgent ? 'timeSensitive' : 'active' }
          : {}),
        data: {
          event: options.event,
          ...(options.parentOrderId
            ? {
                parentOrderId: options.parentOrderId,
              }
            : {}),
        },
      },
      trigger:
        Platform.OS === 'android'
          ? {
              channelId: soundEnabled
                ? DRIVER_ORDERS_CHANNEL_ID
                : DRIVER_ORDERS_SILENT_CHANNEL_ID,
            }
          : null,
    });
  } catch {
    // Ignore local scheduling errors on unsupported runtimes
  }

  return true;
}
