'use client';

import { FormEvent, useState } from 'react';
import { usePathname } from 'next/navigation';
import { api, ApiError, Provider, toman } from '@/lib/api';
import { useToken } from '@/lib/hooks';
import { priceOf } from '@/lib/price';
import Price from './Price';
import { track } from '@/lib/analytics';
import { field, LoginButton, primary, Sheet } from './ui';

export default function BookingSheet({ provider, initial, title, onClose }: { provider: Provider; initial?: string; title: string; onClose: () => void }) {
  const token = useToken();
  const pathname = usePathname();
  const boarding = provider.type === 'BOARDING';
  const [serviceId, setServiceId] = useState(initial ?? (provider.services.length === 1 ? provider.services[0].id : ''));
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');

  const service = provider.services.find((s) => s.id === serviceId);
  const nights = start && end ? Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 86_400_000) : 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await api('/bookings', {
        method: 'POST',
        body: { serviceId, scheduledAt: new Date(start).toISOString(), ...(boarding ? { endsAt: new Date(end).toISOString() } : {}) },
      });
      setDone(true);
      setMessage('درخواست رزرو ثبت شد و در انتظار تأیید است.');
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      setMessage(
        status === 429 ? 'چند درخواست بی‌پاسخ دارید. تا پاسخ آن‌ها صبر کنید.'
          : status === 409 ? 'این زمان پر است. زمان دیگری انتخاب کنید.'
          : status === 422 ? 'مرکز در این زمان تعطیل است. زمان دیگری انتخاب کنید.'
          : status === 400 ? (boarding ? 'تاریخ ورود و خروج را بررسی کنید.' : 'زمان باید در آینده باشد.')
          : 'ثبت رزرو انجام نشد.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={title} onClose={onClose}>
      {provider.services.length === 0 ? (
        <p className="text-sm text-ink-soft">هنوز خدمتی ثبت نشده است. لطفاً تماس بگیرید.</p>
      ) : !token ? (
        <LoginButton next={pathname}>برای رزرو وارد شوید</LoginButton>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <select required aria-label="خدمت" value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={field}>
            <option value="">انتخاب خدمت</option>
            {provider.services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} - {toman(priceOf(s).now)}{priceOf(s).percent ? ` (${priceOf(s).percent.toLocaleString('fa-IR')}٪ تخفیف)` : ''}
              </option>
            ))}
          </select>
          <label className="block text-sm">
            {boarding ? 'زمان ورود' : 'زمان مراجعه'}
            <input required type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className={field} />
          </label>
          {boarding && (
            <label className="block text-sm">
              زمان خروج
              <input required type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className={field} />
            </label>
          )}
          {boarding && service && nights > 0 && (
            <p className="text-sm font-bold">{nights.toLocaleString('fa-IR')} شب · {toman(priceOf(service).now * nights)}</p>
          )}
          {service && priceOf(service).was !== null && (
            <p className="text-sm"><Price service={service} /></p>
          )}
          {!done && (
            <button disabled={busy} onClick={() => track('booking_click', `${provider.type === 'CLINIC' ? 'clinic' : provider.type === 'BOARDING' ? 'boarding' : 'trainer'}:${provider.id}`)} className={primary}>
              ثبت رزرو
            </button>
          )}
          <p role="status" className="text-sm text-center">{message}</p>
        </form>
      )}
    </Sheet>
  );
}
