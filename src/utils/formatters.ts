import { getCalendars } from 'expo-localization';

import type { AddressSnapshot } from '@/types/api/driver';

const egpFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('ar-EG', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

const timeFormatter12h = new Intl.DateTimeFormat('ar-EG', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

const timeFormatter24h = new Intl.DateTimeFormat('ar-EG', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function deviceUses24HourClock(): boolean {
  try {
    return getCalendars()[0]?.uses24hourClock === true;
  } catch {
    return false;
  }
}

/**
 * Converts integer piasters (100 piasters = 1 EGP) to display string e.g. "105.00 ج.م".
 */
export function formatPricePiasters(piasters: number | null | undefined): string {
  if (piasters === null || piasters === undefined || !Number.isFinite(piasters)) {
    return '—';
  }
  return `${egpFormatter.format(piasters / 100)} ج.م`;
}

export function formatDistanceMeters(meters: number | null | undefined): string {
  if (meters === null || meters === undefined || !Number.isFinite(meters) || meters < 0) {
    return '—';
  }
  if (meters < 1000) {
    return `${Math.round(meters)} م`;
  }
  return `${(meters / 1000).toFixed(1)} كم`;
}

export function formatCoordinates(lat: number | null | undefined, lng: number | null | undefined): string {
  if (
    lat === null ||
    lat === undefined ||
    lng === null ||
    lng === undefined ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng)
  ) {
    return '—';
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

export function formatTimeArabic(
  iso: string | null | undefined,
  uses24Hour?: boolean | null
): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const use24 = uses24Hour ?? deviceUses24HourClock();
  return (use24 ? timeFormatter24h : timeFormatter12h).format(date);
}

export function formatDateArabic(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return dateFormatter.format(date);
}

export function formatNotificationTimestamp(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const now = new Date();
  const timeStr = formatTimeArabic(iso);
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    return `اليوم • ${timeStr}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) {
    return `أمس • ${timeStr}`;
  }

  return `${formatDateArabic(iso)} • ${timeStr}`;
}

export function formatAddressSnapshot(snapshot: AddressSnapshot): string {
  const parts: string[] = [];
  if (snapshot.label) parts.push(snapshot.label);
  const streetParts: string[] = [];
  if (snapshot.areaName) streetParts.push(snapshot.areaName);
  if (snapshot.street) streetParts.push(snapshot.street);
  if (snapshot.building) streetParts.push(`عمارة ${snapshot.building}`);
  if (snapshot.floor) streetParts.push(`الدور ${snapshot.floor}`);
  if (snapshot.apartment) streetParts.push(`شقة ${snapshot.apartment}`);

  const base = streetParts.join('، ');
  const labeled = parts.length > 0 && base ? `${parts[0]} — ${base}` : base || parts[0] || '';
  if (snapshot.landmark) {
    return `${labeled} (${snapshot.landmark})`;
  }
  return labeled;
}

export function getInitialsArabic(name: string | null | undefined): string {
  if (!name) return 'س';
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'س';
  if (words.length === 1) return words[0].slice(0, 1);
  return `${words[0].slice(0, 1)} ${words[1].slice(0, 1)}`;
}

export function resolveImageUrl(url: string | null | undefined, baseUrl: string): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return `${normalizedBase}${normalizedPath}`;
}
