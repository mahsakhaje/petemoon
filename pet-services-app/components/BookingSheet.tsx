'use client';

import { FormEvent, useState } from 'react';
import { usePathname } from 'next/navigation';
import { api, ApiError, Overview, Provider, toman } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import { addDays, tehranToday, weekday } from '@/lib/jalali';
import { priceOf } from '@/lib/price';
import Price from './Price';
import DateField from './DateField';
import { track } from '@/lib/analytics';
import { field, LoginButton, primary, Sheet } from './ui';

interface Slot {
  time: string;
  at: string;
  free: boolean;
}

const persianTime = (time: string) => time.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export default function BookingSheet({ provider, initial, title, onClose }: { provider: Provider; initial?: string; title: string; onClose: () => void }) {
  const token = useToken();
  const pathname = usePathname();
  const boarding = provider.type === 'BOARDING';
  const only = provider.services.length === 1 ? provider.services[0].id : '';
  const [serviceId, setServiceId] = useState(provider.services.some((s) => s.id === initial) ? initial! : only);
  const [date, setDate] = useState('');
  const [leave, setLeave] = useState('');
  const [at, setAt] = useState('');
  const [petId, setPetId] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');

  const me = useApi<Overview>(token && provider.type === 'CLINIC' ? '/users/me/overview' : null);
  const slots = useApi<{ data: Slot[] }>(!boarding && token && serviceId && date ? `/providers/${provider.id}/slots?serviceId=${serviceId}&date=${date}` : null);

  const service = provider.services.find((s) => s.id === serviceId);
  const nights = date && leave ? Math.round((Date.parse(leave) - Date.parse(date)) / 86_400_000) : 0;
  const closed = (day: string) => !!provider.closedDates?.includes(day) || !!provider.closedWeekdays?.includes(weekday(day));
  // A stay starts and ends at the opening hour, ten o'clock if the place never closes.
  const dropOff = (day: string) => new Date(`${day}T${String(provider.is24h ? 10 : provider.opensAt ?? 10).padStart(2, '0')}:00:00+03:30`).toISOString();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (boarding ? !date || !leave : !at) {
      setMessage(boarding ? 'تاریخ ورود و خروج را انتخاب کنید.' : 'روز و ساعت را انتخاب کنید.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await api('/bookings', {
        method: 'POST',
        body: { serviceId, scheduledAt: boarding ? dropOff(date) : at, ...(boarding ? { endsAt: dropOff(leave) } : {}), ...(petId ? { petId } : {}) },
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
      if (status === 409) {
        setAt('');
        slots.reload();
      }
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
          <select required aria-label="خدمت" value={serviceId} onChange={(e) => { setServiceId(e.target.value); setAt(''); }} className={field}>
            <option value="">انتخاب خدمت</option>
            {provider.services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} - {toman(priceOf(s).now)}{priceOf(s).percent ? ` (${priceOf(s).percent.toLocaleString('fa-IR')}٪ تخفیف)` : ''}
              </option>
            ))}
          </select>
          <DateField label={boarding ? 'تاریخ ورود' : 'روز مراجعه'} value={date} disabled={closed}
            onChange={(day) => { setDate(day); setAt(''); if (leave && leave <= day) setLeave(''); }} />
          {boarding && (
            <DateField key={date} label="تاریخ خروج" value={leave} from={addDays(date || tehranToday(), 1)} disabled={closed} onChange={setLeave} />
          )}
          {!boarding && serviceId && date && (
            <div role="group" aria-label="ساعت‌های خالی">
              {!slots.data ? (
                <p className="text-sm text-ink-soft">{slots.error ? 'دریافت ساعت‌ها انجام نشد.' : 'در حال بارگذاری ساعت‌ها…'}</p>
              ) : !slots.data.data.some((s) => s.free) ? (
                <p className="text-sm text-ink-soft">در این روز ساعت خالی نیست. روز دیگری انتخاب کنید.</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {slots.data.data.map((s) => (
                    <button key={s.at} type="button" disabled={!s.free} aria-pressed={at === s.at} onClick={() => { setAt(s.at); setMessage(''); }}
                      className={`rounded-xl py-2 text-sm disabled:text-gray-300 disabled:line-through ${at === s.at ? 'bg-brand-500 text-white' : 'bg-canvas'}`}>
                      {persianTime(s.time)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {!!me.data?.pets.length && (
            <label className="block text-sm">
              برای کدام حیوان؟ (اختیاری)
              <select value={petId} onChange={(e) => setPetId(e.target.value)} className={field}>
                <option value="">انتخاب نمی‌کنم</option>
                {me.data.pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <span className="block text-xs text-ink-faint mt-1">با انتخاب حیوان، کلینیک می‌تواند واکسن و نتیجه‌ی ویزیت را در پرونده‌ی او ثبت کند.</span>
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
