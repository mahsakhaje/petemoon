export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export type ProviderType = 'CLINIC' | 'SHOP' | 'BOARDING' | 'TRAINER';

export interface Service {
  id: string;
  name: string;
  price: string; // Prisma sends Decimal values as strings
  discountPrice: string | null;
  discountUntil: string | null;
  duration: number | null;
  description: string | null;
  sessions: number | null;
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
  lat: number | null;
  lng: number | null;
  opensAt: number | null;
  closesAt: number | null;
  is24h: boolean;
  specialty: string | null;
  experienceYears: number | null;
  studentCount: number | null;
  closedWeekdays?: number[];
  closedDates?: string[];
}

export interface VisitRecord {
  id: string;
  petId: string;
  kind: 'VACCINE' | 'DEWORM' | 'VISIT';
  title: string;
  note: string | null;
  nextDueAt: string | null;
  createdAt: string;
  provider: { name: string };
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
  lat: number | null;
  lng: number | null;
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
  views: number;
}

export const routes: Record<ProviderType, 'clinic' | 'petshop' | 'boarding' | 'trainer'> = {
  TRAINER: 'trainer',
  CLINIC: 'clinic',
  SHOP: 'petshop',
  BOARDING: 'boarding',
};

/** An uploaded picture is stored as a path on the API; other addresses are used as they are. */
export const mediaUrl = (url: string | null | undefined) => (url?.startsWith('/api/') ? new URL(url, API_URL).href : url);

export const toman = (value: string | number) => `${Number(value).toLocaleString('fa-IR')} تومان`;

export class ApiError extends Error {
  constructor(public status: number, public retryAfter?: number) {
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
  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as { retryAfter?: number } | null;
    throw new ApiError(response.status, problem?.retryAfter);
  }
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

export interface Overview {
  bookings: { pending: number; confirmed: number };
  user: { name: string; phone: string; createdAt: string };
  pets: { id: string; name: string; species: 'DOG' | 'CAT' | 'BIRD' | 'OTHER'; breed: string | null; sex: 'MALE' | 'FEMALE' | null; birthDate: string | null }[];
  reminders: { id: string; title: string; dueAt: string; pet: { name: string } }[];
  reviewCount: number;
}

export const speciesLabels: Record<string, string> = { DOG: 'سگ', CAT: 'گربه', BIRD: 'پرنده', OTHER: 'سایر' };

export interface QuestionSummary {
  id: string;
  title: string;
  body: string;
  species: string;
  author: string;
  createdAt: string;
  answerCount: number;
  hasExpert: boolean;
}

export interface Answer {
  id: string;
  text: string;
  author: string;
  expert: boolean;
  clinic: { id: string; name: string } | null;
  createdAt: string;
}

export type QuestionFull = Omit<QuestionSummary, 'answerCount' | 'hasExpert'> & { answers: Answer[] };
