'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { BookingList } from '@/components/provider/booking-list';
import { OrderList } from '@/components/provider/order-list';
import { useAuthStore } from '@/store/auth.store';
import type { Conversation } from '@/components/question-thread';

export default function Page() {
  const type = useAuthStore((s) => s.user?.type);
  const questions = useQuery({
    queryKey: ['/providers/me/conversations'],
    enabled: type === 'CLINIC',
    queryFn: async () => (await api.get<{ data: Conversation[] }>('/providers/me/conversations')).data.data,
    refetchInterval: 30_000,
  });
  const waiting = questions.data?.filter((c) => !c.messages.at(-1)?.fromVet).length ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {waiting > 0 && (
        <Link href="/provider/questions" className="block rounded-xl border border-warning p-4 text-sm font-bold">
          {waiting.toLocaleString('fa-IR')} پرسش در انتظار پاسخ است
        </Link>
      )}
      <h1 className="text-xl font-bold">{type === 'SHOP' ? 'سفارش‌های جدید' : 'درخواست‌های در انتظار تأیید'}</h1>
      {type === 'SHOP'
        ? <OrderList status="PENDING" empty="سفارش جدیدی ندارید." />
        : <BookingList status="PENDING" empty="درخواست تازه‌ای ندارید." />}
    </div>
  );
}
