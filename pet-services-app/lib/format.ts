import type { Provider } from './api';

/** Open by its usual hours, Tehran time; a closing hour before the opening one means past midnight. */
export function isOpenNow({ is24h, opensAt, closesAt }: Pick<Provider, 'is24h' | 'opensAt' | 'closesAt'>) {
  if (is24h) return true;
  if (opensAt === null || closesAt === null) return false;
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tehran' }).format(new Date()));
  if (opensAt === closesAt) return true;
  return closesAt > opensAt ? hour >= opensAt && hour < closesAt : hour >= opensAt || hour < closesAt;
}

export function openBadge(p: Pick<Provider, 'is24h' | 'opensAt' | 'closesAt'>) {
  if (p.is24h) return { text: '۲۴ ساعته', tone: 'bg-coral-50 text-coral-700' };
  if (p.opensAt === null || p.closesAt === null) return null;
  return isOpenNow(p)
    ? { text: `باز تا ${p.closesAt.toLocaleString('fa-IR')}`, tone: 'bg-brand-50 text-brand-700' }
    : { text: 'بسته', tone: 'bg-gray-100 text-ink-soft' };
}

export const readMinutes = (text: string) => Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 180));

export function daysLeft(date: string) {
  const days = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return 'تاریخ گذشته';
  return days === 0 ? 'امروز' : `${days.toLocaleString('fa-IR')} روز دیگر`;
}
