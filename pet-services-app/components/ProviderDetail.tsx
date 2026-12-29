'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { api, ApiError, Provider, ProviderType, routes, toman } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import { track } from '@/lib/analytics';
import ContactActions from './ContactActions';
import FavoriteButton from './FavoriteButton';
import ProviderImage from './ProviderImage';
import Status from './Status';
import Rating from './Rating';
import Reviews from './Reviews';

export default function ProviderDetail({ id, type }: { id: string; type: ProviderType }) {
  const { data: provider, error, reload } = useApi<Provider>(`/providers/${encodeURIComponent(id)}`);
  const route = routes[type];

  if (error instanceof ApiError && error.status === 404) {
    return <p className="px-6 py-10 text-center text-gray-600">این مورد پیدا نشد.</p>;
  }
  if (!provider) return <Status error={error} />;
  if (provider.type !== type) return <p className="px-6 py-10 text-center text-gray-600">این مورد پیدا نشد.</p>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-64">
        <ProviderImage url={provider.imageUrl} name={provider.name} className="w-full h-full" />
        <Link href={`/${route}`} className="absolute top-4 right-4 bg-white/90 rounded-full px-3 py-2 shadow-lg" aria-label="بازگشت">→</Link>
        <FavoriteButton type={route} id={provider.id} />
      </div>

      <div className="px-6 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">{provider.name}</h1>
          <p className="mb-2"><Rating value={provider.rating} count={provider.reviewCount} /></p>
          <p className="text-gray-600 leading-relaxed">{provider.description}</p>
        </div>

        {provider.features.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {provider.features.map((f) => (
              <div key={f} className="bg-navy-50 rounded-lg p-3 text-sm text-gray-700">{f}</div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-4 space-y-2 text-sm text-gray-600">
          <p>{provider.address}</p>
          <p dir="ltr" className="text-right">{provider.contactPhone}</p>
          <p>{provider.hours}</p>
        </div>

        {!!provider.doctors?.length && (
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-gray-800">پزشکان</h2>
            {provider.doctors.map((d) => (
              <Link key={d.id} href={`/doctor/${d.id}`} className="bg-white rounded-xl border border-gray-200 p-3 flex justify-between gap-3">
                <span className="font-medium text-gray-800">{d.name}</span>
                <Rating value={d.rating} count={d.reviewCount} />
              </Link>
            ))}
          </div>
        )}

        <ContactActions name={provider.name} phone={provider.contactPhone ?? ''} address={provider.address ?? ''}
          target={`${route}:${provider.id}`} />

        {type === 'SHOP' ? <OrderForm provider={provider} /> : <BookingForm provider={provider} />}

        <Reviews targetType="PROVIDER" targetId={provider.id} onChange={reload} />
      </div>
    </div>
  );
}

const button = 'w-full bg-orange-500 text-white rounded-xl py-3 font-medium disabled:opacity-50';
const field = 'w-full border border-gray-200 rounded-xl px-4 py-3 bg-white';

function LoginPrompt({ provider }: { provider: Provider }) {
  return (
    <Link href={`/login?next=/${routes[provider.type]}/${provider.id}`} className={`${button} block text-center`}>
      {provider.type === 'SHOP' ? 'برای سفارش وارد شوید' : 'برای رزرو وارد شوید'}
    </Link>
  );
}

function BookingForm({ provider }: { provider: Provider }) {
  const token = useToken();
  const [serviceId, setServiceId] = useState('');
  const [time, setTime] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    track('booking_click', `${routes[provider.type]}:${provider.id}`);
    setBusy(true);
    setMessage('');
    try {
      await api('/bookings', {
        method: 'POST',
        body: { serviceId, scheduledAt: new Date(time).toISOString() },
      });
      setMessage('درخواست رزرو ثبت شد و در انتظار تأیید است.');
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      setMessage(
        status === 409 ? 'این زمان قبلاً رزرو شده است.'
          : status === 400 ? 'زمان باید در آینده باشد.'
          : status === 403 ? 'با حساب کاربری مشتری وارد شوید.'
          : 'ثبت رزرو انجام نشد.'
      );
    } finally {
      setBusy(false);
    }
  }

  if (provider.services.length === 0) return <p className="text-sm text-gray-500">هنوز خدمتی ثبت نشده است.</p>;

  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-lg font-bold text-gray-800">رزرو نوبت</h2>
      <select required aria-label="خدمت" value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={field}>
        <option value="">انتخاب خدمت</option>
        {provider.services.map((s) => (
          <option key={s.id} value={s.id}>{s.name} - {toman(s.price)}</option>
        ))}
      </select>
      {token ? (
        <>
          <input required type="datetime-local" aria-label={provider.type === 'BOARDING' ? 'زمان ورود' : 'زمان مراجعه'}
            value={time} onChange={(e) => setTime(e.target.value)} className={field} />
          <button disabled={busy} className={button}>ثبت رزرو</button>
        </>
      ) : (
        <LoginPrompt provider={provider} />
      )}
      <p role="status" className="text-sm text-center text-gray-700">{message}</p>
    </form>
  );
}

function OrderForm({ provider }: { provider: Provider }) {
  const token = useToken();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const items = Object.entries(counts).filter(([, n]) => n > 0).map(([serviceId, quantity]) => ({ serviceId, quantity }));
  const total = provider.services.reduce((sum, s) => sum + Number(s.price) * (counts[s.id] ?? 0), 0);
  const change = (id: string, by: number) => setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + by) }));

  async function submit() {
    setBusy(true);
    setMessage('');
    try {
      await api('/orders', { method: 'POST', body: { providerId: provider.id, items } });
      setCounts({});
      setMessage('سفارش ثبت شد. پرداخت آنلاین هنوز فعال نیست.');
    } catch (error) {
      setMessage(error instanceof ApiError && error.status === 403 ? 'با حساب کاربری مشتری وارد شوید.' : 'ثبت سفارش انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-gray-800">سفارش</h2>
      {provider.services.map((s) => (
        <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-3 flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-gray-800">{s.name}</p>
            <p className="text-sm text-gray-600">{toman(s.price)}</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => change(s.id, 1)} aria-label={`افزودن ${s.name}`} className="w-8 h-8 rounded-full bg-orange-500 text-white">+</button>
            <span>{(counts[s.id] ?? 0).toLocaleString('fa-IR')}</span>
            <button type="button" onClick={() => change(s.id, -1)} aria-label={`کم‌کردن ${s.name}`} className="w-8 h-8 rounded-full bg-gray-100">−</button>
          </div>
        </div>
      ))}
      {token ? (
        <button type="button" onClick={submit} disabled={busy || items.length === 0} className={button}>
          ثبت سفارش {total > 0 && `(${toman(total)})`}
        </button>
      ) : (
        <LoginPrompt provider={provider} />
      )}
      <p role="status" className="text-sm text-center text-gray-700">{message}</p>
    </div>
  );
}
