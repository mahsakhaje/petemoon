'use client';

import { useMemo, useSyncExternalStore } from 'react';

export interface Area {
  name: string;
  lat: number;
  lng: number;
}

export const AREAS: Area[] = [
  { name: 'تهران، ونک', lat: 35.757, lng: 51.41 },
  { name: 'تهران، تجریش', lat: 35.805, lng: 51.434 },
  { name: 'تهران، سعادت‌آباد', lat: 35.781, lng: 51.376 },
  { name: 'تهران، پونک', lat: 35.761, lng: 51.332 },
  { name: 'تهران، نارمک', lat: 35.741, lng: 51.503 },
  { name: 'تهران، انقلاب', lat: 35.701, lng: 51.391 },
];

const KEY = 'area';
const EVENT = 'area-changed';

function read() {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function setArea(area: Area) {
  try {
    localStorage.setItem(KEY, JSON.stringify(area));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useArea(): Area {
  const raw = useSyncExternalStore(subscribe, read, () => '');
  return useMemo(() => {
    try {
      return raw ? (JSON.parse(raw) as Area) : AREAS[0];
    } catch {
      return AREAS[0];
    }
  }, [raw]);
}

interface Point {
  lat: number | null;
  lng: number | null;
}

/** Straight-line distance in km, or null when the place has no coordinates. */
export function distance(from: Area, to: Point): number | null {
  if (to.lat === null || to.lng === null) return null;
  const rad = Math.PI / 180;
  const x = (to.lng - from.lng) * rad * Math.cos(((to.lat + from.lat) / 2) * rad);
  const y = (to.lat - from.lat) * rad;
  return Math.sqrt(x * x + y * y) * 6371;
}

export function distanceText(from: Area, to: Point) {
  const km = distance(from, to);
  return km === null ? null : `${km.toLocaleString('fa-IR', { maximumFractionDigits: 1 })} کیلومتر`;
}

export const byDistance = <T extends Point>(from: Area, list: T[]) =>
  [...list].sort((a, b) => (distance(from, a) ?? 1e9) - (distance(from, b) ?? 1e9));

/** Addresses the user saved. They stay on this device, like the chosen area. */
const SAVED = 'addresses';

export function savedAddresses(): Area[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED) ?? '[]') as Area[];
  } catch {
    return [];
  }
}

export function storeAddresses(list: Area[]) {
  try {
    localStorage.setItem(SAVED, JSON.stringify(list));
  } catch {
    /* storage is full or blocked */
  }
}

/** The device position, or a sentence saying why it could not be read. */
export function currentPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    // Browsers only give the position over https or on localhost.
    if (!window.isSecureContext) return reject(new Error('مرورگر فقط در نشانی امن (https) موقعیت را می‌دهد. محله را انتخاب کنید یا آدرس را روی نقشه بگذارید.'));
    if (!navigator.geolocation) return reject(new Error('این دستگاه موقعیت مکانی ندارد.'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (error) => reject(new Error(error.code === error.PERMISSION_DENIED
        ? 'دسترسی به موقعیت بسته است. آن را در تنظیمات مرورگر یا گوشی باز کنید.'
        : 'موقعیت پیدا نشد. GPS را روشن کنید و دوباره بزنید.')),
      { timeout: 10_000, maximumAge: 60_000 }
    );
  });
}
