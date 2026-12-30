'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { api, AUTH_EVENT, readToken } from './api';

function subscribe(onChange: () => void) {
  window.addEventListener(AUTH_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(AUTH_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** undefined while rendering on the server, null when signed out. */
/** false on the server and on the first render, for text that depends on the current time. */
export function useMounted(): boolean {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}

export function useToken(): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(subscribe, readToken, () => undefined);
}

/** `initial` is what the server already fetched; the browser still asks again for fresh data. */
export function useApi<T>(path: string | null, initial?: T) {
  const [data, setData] = useState<T | undefined>(initial);
  const [error, setError] = useState<Error>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    setError(undefined);
    api<T>(path).then(
      (value) => active && setData(value),
      (reason) => active && setError(reason)
    );
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}
