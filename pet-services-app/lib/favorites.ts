'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { track } from './analytics';

export type FavoriteType = 'clinic' | 'petshop' | 'trainer' | 'park' | 'boarding' | 'education';

const KEY = 'favorites';
const EVENT = 'favorites-changed';

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function parse(raw: string): string[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function toggleFavorite(type: FavoriteType, id: number | string) {
  const key = `${type}:${id}`;
  const current = parse(read());
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENT));
  if (next.includes(key)) track('favorite_add', key);
}

export function useFavorites(): string[] {
  const raw = useSyncExternalStore(subscribe, read, () => '[]');
  return useMemo(() => parse(raw), [raw]);
}
