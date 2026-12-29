'use client';

import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Clock, Receipt, Store, Users } from 'lucide-react';
import api from '@/lib/api';
import { StatCard } from '@/components/dashboard/stat-card';
import type { AdminStats } from '@/lib/types';

export default function Page() {
  const { data, isError } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => (await api.get<AdminStats>('/admin/stats')).data,
  });

  if (isError) return <p className="text-danger">دریافت اطلاعات انجام نشد.</p>;
  if (!data) return <p>در حال بارگذاری…</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">داشبورد</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={Store} label="ارائه‌دهندگان" value={data.totalProviders} />
        <StatCard icon={Clock} label="در انتظار تأیید" value={data.pendingProviders} />
        <StatCard icon={Users} label="کاربران" value={data.totalUsers} />
        <StatCard icon={CalendarDays} label="رزروها" value={data.totalBookings} />
        <StatCard icon={Receipt} label="سفارش‌ها" value={data.totalOrders} />
      </div>
    </div>
  );
}
