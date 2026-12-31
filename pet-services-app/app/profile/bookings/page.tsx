'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api, ProviderType, routes, toman } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import Gate from '@/components/Gate';
import { card, Empty, Loading } from '@/components/ui';

interface Item {
  id: string;
  status: string;
  totalAmount: string;
  scheduledAt?: string;
  endsAt?: string | null;
  createdAt: string;
  provider: { id: string; name: string; type: ProviderType };
  service?: { id: string; name: string };
  pet?: { name: string } | null;
}

const labels: Record<string, string> = {
  PENDING: 'در انتظار', CONFIRMED: 'تأیید شده', COMPLETED: 'انجام شده', CANCELLED: 'لغو شده',
  PAID: 'پرداخت شده', SHIPPED: 'ارسال شده', DELIVERED: 'تحویل شده',
};
const date = (value: string) => new Date(value).toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short' });

export default function Page() {
  return (
    <Gate title="رزروها" path="/profile/bookings">
      <List title="رزروهای من" base="/bookings" />
      {/* پت‌شاپ در نسخه‌ی اول غیرفعال است
      <List title="سفارش‌های من" base="/orders" /> */}
    </Gate>
  );
}

function List({ title, base }: { title: string; base: '/bookings' | '/orders' }) {
  const { data, error, reload } = useApi<{ data: Item[] }>(`${base}/me`);
  const [failed, setFailed] = useState(false);

  async function cancel(id: string) {
    setFailed(false);
    try {
      await api(`${base}/${id}/cancel`, { method: 'PATCH' });
    } catch {
      setFailed(true);
    }
    reload();
  }

  return (
    <section className="space-y-3">
      <h2 className="font-bold text-lg">{title}</h2>
      {failed && <p role="alert" className="text-sm text-coral-700">لغو انجام نشد.</p>}
      {!data ? <Loading error={error} /> : data.data.length === 0 && <Empty>هنوز موردی ندارید.</Empty>}
      {data?.data.map((item) => (
        <div key={item.id} className={`${card} p-4 flex justify-between gap-3 text-sm`}>
          <span>
            <b className="block text-base">{item.provider.name}</b>
            <span className="block">{item.service?.name}{item.pet && ` · ${item.pet.name}`} · {toman(item.totalAmount)}</span>
            <span className="text-ink-soft">{date(item.scheduledAt ?? item.createdAt)}{item.endsAt && ` تا ${date(item.endsAt)}`}</span>
          </span>
          <span className="text-left shrink-0">
            <span className="block">{labels[item.status] ?? item.status}</span>
            {(item.status === 'PENDING' || (item.status === 'CONFIRMED' && new Date(item.scheduledAt!) > new Date())) && <button type="button" onClick={() => window.confirm('لغو شود؟') && cancel(item.id)} className="text-coral-700 mt-2">لغو</button>}
            {item.service && item.provider.type !== 'SHOP' && (item.status === 'COMPLETED' || item.status === 'CANCELLED') && (
              <Link href={`/${routes[item.provider.type]}/${item.provider.id}?book=${item.service.id}`} className="block text-brand-600 font-bold mt-2">رزرو دوباره</Link>
            )}
          </span>
        </div>
      ))}
    </section>
  );
}
