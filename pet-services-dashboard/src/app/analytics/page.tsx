'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';

interface Analytics {
  visitors: number;
  newUsers: number;
  events: Record<string, number>;
  daily: { day: string; views: number; visitors: number }[];
  topPages: { path: string; count: number }[];
  topTargets: { target: string; count: number }[];
  bookings: Record<string, number>;
  orders: Record<string, number>;
}

const eventLabels: Record<string, string> = {
  page_view: 'بازدید صفحه',
  call_click: 'کلیک تماس',
  route_click: 'کلیک مسیر',
  share_click: 'اشتراک‌گذاری',
  favorite_add: 'افزودن به علاقه‌مندی',
  booking_click: 'کلیک رزرو',
  chat_start: 'شروع گفت‌وگو',
};

const statusLabels: Record<string, string> = {
  PENDING: 'در انتظار',
  CONFIRMED: 'تأیید شده',
  COMPLETED: 'انجام شده',
  CANCELLED: 'لغو شده',
  PAID: 'پرداخت شده',
  SHIPPED: 'ارسال شده',
  DELIVERED: 'تحویل شده',
};

const fa = (n: number) => n.toLocaleString('fa-IR');

// Bars are scaled to the largest value in the same list.
function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <h2 className="mb-3 font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-neutral-500">هنوز داده‌ای نیست.</p>}
      <ul className="space-y-2">
        {rows.map(([label, n]) => (
          <li key={label} className="text-sm">
            <div className="flex justify-between gap-2">
              <bdi>{label}</bdi>
              <span>{fa(n)}</span>
            </div>
            <div className="mt-1 h-2 rounded bg-neutral-200 dark:bg-neutral-800">
              <div className="h-2 rounded bg-accent-500" style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Report() {
  const [days, setDays] = useState(30);
  const { data, isError } = useQuery({
    queryKey: ['analytics', days],
    queryFn: async () => (await api.get<Analytics>('/admin/analytics', { params: { days } })).data,
  });

  const entries = (record: Record<string, number>, labels: Record<string, string>) =>
    Object.entries(record).map(([key, n]): [string, number] => [labels[key] ?? key, n]);

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">آنالیتیکس</h1>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="بازه‌ی زمانی"
          className="rounded-lg border border-neutral-300 bg-transparent px-3 py-1">
          <option value={7}>۷ روز</option>
          <option value={30}>۳۰ روز</option>
          <option value={90}>۹۰ روز</option>
        </select>
      </div>
      {isError && <p className="text-danger">دریافت گزارش انجام نشد.</p>}
      {!data && !isError && <p>در حال بارگذاری…</p>}
      {data && (
        <>
          <div className="grid grid-cols-3 gap-4">
            {([
              ['بازدیدکننده', data.visitors],
              ['بازدید صفحه', data.events.page_view ?? 0],
              ['کاربر جدید', data.newUsers],
            ] as [string, number][]).map(([label, n]) => (
              <div key={label} className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
                <p className="text-sm text-neutral-500">{label}</p>
                <p className="text-2xl font-bold">{fa(n)}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Bars title="بازدید روزانه" rows={data.daily.map((d) => [new Date(d.day).toLocaleDateString('fa-IR', { timeZone: 'UTC' }), d.views])} />
            <Bars title="رفتار کاربران" rows={entries(data.events, eventLabels)} />
            <Bars title="صفحه‌های پربازدید" rows={data.topPages.map((p) => [p.path, p.count])} />
            <Bars title="موارد پرتوجه" rows={data.topTargets.map((t) => [t.target, t.count])} />
            <Bars title="رزروها" rows={entries(data.bookings, statusLabels)} />
            <Bars title="سفارش‌ها" rows={entries(data.orders, statusLabels)} />
          </div>
        </>
      )}
    </main>
  );
}

export default function AnalyticsPage() {
  // The token lives in localStorage, so render only in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return mounted ? (
    <AuthGuard>
      <Report />
    </AuthGuard>
  ) : null;
}
