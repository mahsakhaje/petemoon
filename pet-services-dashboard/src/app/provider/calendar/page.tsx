'use client';

import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { statusLabels } from '@/components/bars';
import { Me, ownerName, ProviderBooking } from '@/lib/provider';

// Saturday first; the numbers are JavaScript weekdays (0 = Sunday).
const weekdays: [number, string][] = [
  [6, 'شنبه'], [0, 'یکشنبه'], [1, 'دوشنبه'], [2, 'سه‌شنبه'], [3, 'چهارشنبه'], [4, 'پنج‌شنبه'], [5, 'جمعه'],
];

const dayName = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('fa-IR', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
const time = (iso: string) =>
  new Date(iso).toLocaleTimeString('fa-IR', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit' });
const shift = (date: string, days: number) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export default function Page() {
  const client = useQueryClient();
  const [from, setFrom] = useState<string>();
  const me = useQuery({ queryKey: ['/providers/me'], queryFn: async () => (await api.get<Me>('/providers/me')).data });
  const calendar = useQuery({
    queryKey: ['/providers/me/calendar', from],
    queryFn: async () =>
      (await api.get<{ days: { date: string; bookings: ProviderBooking[] }[] }>('/providers/me/calendar', { params: { from } })).data.days,
    refetchInterval: 30_000,
  });
  const save = useMutation({
    mutationFn: (body: Partial<Me>) => api.patch('/providers/me', body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['/providers/me'] }),
  });

  if (me.isError || calendar.isError) return <p className="text-danger">دریافت اطلاعات انجام نشد.</p>;
  if (!me.data) return <p>در حال بارگذاری…</p>;
  const { closedWeekdays, closedDates, capacity, type } = me.data;
  const isClosed = (date: string) => closedDates.includes(date) || closedWeekdays.includes(new Date(`${date}T00:00:00Z`).getUTCDay());
  const first = calendar.data?.[0]?.date;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-xl font-bold">تقویم و ظرفیت</h1>

      <section className="space-y-3 rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
        <Capacity key={String(capacity)} value={capacity} boarding={type === 'BOARDING'} save={(v) => save.mutate({ capacity: v })} />
        <fieldset>
          <legend className="mb-2">تعطیلی هفتگی</legend>
          <div className="flex flex-wrap gap-3">
            {weekdays.map(([n, label]) => (
              <label key={n} className="flex items-center gap-1">
                <input type="checkbox" checked={closedWeekdays.includes(n)} disabled={save.isPending}
                  onChange={(e) => save.mutate({ closedWeekdays: e.target.checked ? [...closedWeekdays, n] : closedWeekdays.filter((d) => d !== n) })} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {save.isError && <p role="alert" className="text-danger">ذخیره نشد.</p>}
        <p className="text-neutral-500">
          {type === 'BOARDING' ? 'در روز تعطیل، ورود و خروج پذیرفته نمی‌شود.' : 'در روز تعطیل و بیرون از ساعت کاری، رزرو تازه ثبت نمی‌شود.'}
          {' '}رزروهای قبلی لغو نمی‌شوند.
        </p>
      </section>

      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={!first} onClick={() => first && setFrom(shift(first, -14))}>دو هفته‌ی قبل</Button>
        <Button size="sm" variant="secondary" disabled={!first} onClick={() => first && setFrom(shift(first, 14))}>دو هفته‌ی بعد</Button>
        {from && <Button size="sm" variant="ghost" onClick={() => setFrom(undefined)}>امروز</Button>}
      </div>

      <ul className="space-y-2">
        {calendar.data?.map((day) => {
          const active = day.bookings.filter((b) => b.status !== 'COMPLETED').length;
          const single = closedDates.includes(day.date);
          return (
            <li key={day.date} data-date={day.date}
              className={`rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800 ${isClosed(day.date) ? 'opacity-60' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b>{dayName(day.date)}</b>
                <span className="flex items-center gap-3">
                  {isClosed(day.date) && <span className="text-danger">تعطیل</span>}
                  {type === 'BOARDING' && capacity
                    ? <span>{active.toLocaleString('fa-IR')} از {capacity.toLocaleString('fa-IR')} جا پر</span>
                    : <span>{day.bookings.length.toLocaleString('fa-IR')} رزرو</span>}
                  {(single || !isClosed(day.date)) && (
                    <Button size="sm" variant="ghost" disabled={save.isPending}
                      onClick={() => save.mutate({ closedDates: single ? closedDates.filter((d) => d !== day.date) : [...closedDates.filter((d) => d >= shift(day.date, -365)), day.date] })}>
                      {single ? 'باز کردن' : 'تعطیل کردن'}
                    </Button>
                  )}
                </span>
              </div>
              {day.bookings.length > 0 && (
                <ul className="mt-2 space-y-1 text-neutral-600 dark:text-neutral-400">
                  {day.bookings.map((b) => (
                    <li key={b.id}>
                      {b.endsAt ? 'اقامت' : time(b.scheduledAt)} · {b.service.name} · {ownerName(b.user)} · {statusLabels[b.status]}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Capacity({ value, boarding, save }: { value: number | null; boarding: boolean; save: (v: number | null) => void }) {
  const [text, setText] = useState(value?.toString() ?? '');
  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); save(text ? Number(text) : null); }} className="flex flex-wrap items-end gap-2">
      <label className="space-y-1">
        <span className="block">{boarding ? 'تعداد جای پانسیون' : 'تعداد نوبت هم‌زمان'}</span>
        <input type="number" min={1} max={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="بدون سقف"
          className="w-40 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 dark:border-neutral-700" />
      </label>
      <Button type="submit">ذخیره‌ی ظرفیت</Button>
    </form>
  );
}
