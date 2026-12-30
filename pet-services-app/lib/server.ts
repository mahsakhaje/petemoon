import 'server-only';
import { API_URL } from './api';

// On a server the API may be reachable at a shorter address than the public one.
const BASE = process.env.API_URL_INTERNAL || API_URL;

/**
 * Public data for building a page on the server, kept for a minute.
 * null means it does not exist; undefined means the API did not answer, and the browser will try again.
 */
export async function fetchPublic<T>(path: string): Promise<T | null | undefined> {
  try {
    const response = await fetch(`${BASE}${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
    if (response.status === 404) return null;
    return response.ok ? ((await response.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}
