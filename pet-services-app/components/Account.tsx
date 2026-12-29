'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { api, setToken, toman } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import Status from './Status';

interface Item {
  id: string;
  status: string;
  totalAmount: string;
  scheduledAt?: string;
  createdAt: string;
  provider: { name: string };
  service?: { name: string };
}

const labels: Record<string, string> = {
  PENDING: 'در انتظار', CONFIRMED: 'تأیید شده', COMPLETED: 'انجام شده', CANCELLED: 'لغو شده',
  PAID: 'پرداخت شده', SHIPPED: 'ارسال شده', DELIVERED: 'تحویل شده',
};

export default function Account() {
  const token = useToken();

  if (token === undefined) return <Status />;
  if (!token) {
    return (
      <div className="px-6 py-8">
        <Link href="/login" className="block text-center bg-orange-500 text-white rounded-xl py-3 font-medium">ورود / ثبت‌نام</Link>
      </div>
    );
  }
  return <SignedIn />;
}

function SignedIn() {
  const me = useApi<{ name: string; phone: string }>('/users/me');
  const bookings = useApi<{ data: Item[] }>('/bookings/me');
  const orders = useApi<{ data: Item[] }>('/orders/me');
  const [name, setName] = useState<string>();
  const [message, setMessage] = useState('');

  if (!me.data) return <Status error={me.error} />;

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await api('/users/me', { method: 'PATCH', body: { name } });
      setMessage('ذخیره شد.');
      me.reload();
    } catch {
      setMessage('ذخیره نشد. نام باید دست‌کم دو حرف باشد.');
    }
  }

  async function cancel(path: string, reload: () => void) {
    try {
      await api(path, { method: 'PATCH' });
    } catch {
      setMessage('لغو انجام نشد.');
    }
    reload();
  }

  const list = (title: string, source: typeof bookings, base: string) => (
    <section>
      <h2 className="font-bold text-gray-800 mb-2">{title}</h2>
      {!source.data ? (
        <Status error={source.error} />
      ) : source.data.data.length === 0 ? (
        <p className="text-sm text-gray-500">هنوز موردی ندارید.</p>
      ) : (
        <ul className="space-y-2">
          {source.data.data.map((item) => (
            <li key={item.id} className="bg-white rounded-xl shadow-sm p-3 text-sm flex justify-between gap-3">
              <div>
                <p className="font-medium text-gray-800">{item.provider.name}</p>
                <p className="text-gray-600">{item.service?.name} {toman(item.totalAmount)}</p>
                <p className="text-gray-500">{new Date(item.scheduledAt ?? item.createdAt).toLocaleString('fa-IR')}</p>
              </div>
              <div className="text-left">
                <p className="text-gray-700">{labels[item.status] ?? item.status}</p>
                {item.status === 'PENDING' && (
                  <button type="button" className="text-red-600 mt-2" onClick={() => cancel(`${base}/${item.id}/cancel`, source.reload)}>لغو</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="px-6 py-6 space-y-6">
      <form onSubmit={save} className="space-y-2">
        <p className="text-sm text-gray-500" dir="ltr">{me.data.phone}</p>
        <div className="flex gap-2">
          <input aria-label="نام" value={name ?? me.data.name} onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-2" />
          <button className="bg-navy-700 text-white rounded-xl px-4">ذخیره</button>
        </div>
        <p role="status" className="text-sm text-gray-600">{message}</p>
      </form>
      {list('رزروهای من', bookings, '/bookings')}
      {list('سفارش‌های من', orders, '/orders')}
      <button type="button" onClick={() => setToken(null)} className="w-full bg-red-50 text-red-600 rounded-xl py-3 font-medium">
        خروج از حساب کاربری
      </button>
    </div>
  );
}
