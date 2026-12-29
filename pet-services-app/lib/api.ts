export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export type ProviderType = 'CLINIC' | 'SHOP' | 'BOARDING' | 'TRAINER';

export interface Service {
  id: string;
  name: string;
  price: string; // Prisma sends Decimal values as strings
  duration: number | null;
}

export interface Provider {
  id: string;
  name: string;
  type: ProviderType;
  description: string | null;
  address: string | null;
  contactPhone: string | null;
  hours: string | null;
  imageUrl: string | null;
  features: string[];
  services: Service[];
  rating: number | null;
  reviewCount: number;
  doctors?: Doctor[];
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string | null;
  rating: number | null;
  reviewCount: number;
  provider?: { id: string; name: string };
}

export interface Park {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  contactPhone: string | null;
  hours: string | null;
  imageUrl: string | null;
  features: string[];
  rating: number | null;
  reviewCount: number;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
}

export const routes: Record<ProviderType, 'clinic' | 'petshop' | 'boarding' | 'trainer'> = {
  TRAINER: 'trainer',
  CLINIC: 'clinic',
  SHOP: 'petshop',
  BOARDING: 'boarding',
};

export const toman = (value: string | number) => `${Number(value).toLocaleString('fa-IR')} تومان`;

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API error ${status}`);
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = readToken();
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (response.status === 401) setToken(null);
  if (!response.ok) throw new ApiError(response.status);
  return response.status === 204 ? (undefined as T) : response.json();
}

const KEY = 'app-token';
export const AUTH_EVENT = 'auth-changed';

export function readToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}
