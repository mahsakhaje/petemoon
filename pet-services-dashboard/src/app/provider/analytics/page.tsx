'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Bars, eventLabels, statusLabels } from '@/components/bars';
import { useAuthStore } from '@/store/auth.store';

interface Report {
  events: Record<string, number>;
  bookings: Record<string, number>;
  orders: Record<string, number>;
}

export default function Page() {
  const shop = useAuthStore((s) => s.user?.type === 'SHOP');
  const [days, setDays] = useState(30);
  const { data, isError } = useQuery({
    queryKey: ['/providers/me/analytics', days],
    queryFn: async () => (await api.get<Report>('/providers/me/analytics', { params: { days } })).data,
  });
  const entries = (record: Record<string, number>, labels: Record<string, string>) =>
    Object.entries(record).map(([key, n]): [string, number] => [labels[key] ?? key, n]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">آمار</h1>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="بازه‌ی زمانی"
          className="rounded-lg border border-neutral-300 bg-transparent px-3 py-1">
          <option value={7}>۷ روز</option>
          <option value={30}>۳۰ روز</option>
          <option value={90}>۹۰ روز</option>
        </select>
      </div>
      {isError && <p className="text-danger">دریافت گزارش انجام نشد.</p>}
      {data && (
        <div className="grid gap-4 md:grid-cols-2">
          <Bars title="رفتار کاربران در صفحه‌ی شما" rows={entries(data.events, eventLabels)} />
          {shop
            ? <Bars title="سفارش‌ها" rows={entries(data.orders, statusLabels)} />
            : <Bars title="رزروها" rows={entries(data.bookings, statusLabels)} />}
        </div>
      )}
    </div>
  );
}
