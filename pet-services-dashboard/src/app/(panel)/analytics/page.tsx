'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Bars, eventLabels, fa, statusLabels } from '@/components/bars';

interface Analytics {
  pilot: { confirmedFast: number | null; completed: number | null; returning: number | null };
  visitors: number;
  newUsers: number;
  events: Record<string, number>;
  daily: { day: string; views: number; visitors: number }[];
  topPages: { path: string; count: number }[];
  topTargets: { target: string; count: number }[];
  bookings: Record<string, number>;
  orders: Record<string, number>;
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const { data, isError } = useQuery({
    queryKey: ['analytics', days],
    queryFn: async () => (await api.get<Analytics>('/admin/analytics', { params: { days } })).data,
  });

  const entries = (record: Record<string, number>, labels: Record<string, string>) =>
    Object.entries(record).map(([key, n]): [string, number] => [labels[key] ?? key, n]);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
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
          <div className="grid grid-cols-3 gap-4">
            {([
              ['تأیید در کمتر از ۲ ساعت', data.pilot.confirmedFast],
              ['رزروهای انجام‌شده', data.pilot.completed],
              ['کاربران با بیش از یک رزرو', data.pilot.returning],
            ] as [string, number | null][]).map(([label, n]) => (
              <div key={label} className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
                <p className="text-sm text-neutral-500">{label}</p>
                <p className="text-2xl font-bold">{n === null ? '—' : `${fa(n)}٪`}</p>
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
    </div>
  );
}
