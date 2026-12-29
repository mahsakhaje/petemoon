import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function formatDate(dateStr: string | Date): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number | string | undefined): string {
  if (amount === undefined || amount === null) return '—';
  return Number(amount).toLocaleString('fa-IR');
}
