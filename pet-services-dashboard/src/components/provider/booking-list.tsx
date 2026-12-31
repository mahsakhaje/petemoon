'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { statusLabels } from '@/components/bars';
import { useAuthStore } from '@/store/auth.store';
import { VisitRecords } from './visit-records';
import { dateTime, ownerName, ProviderBooking, toman } from '@/lib/provider';

const species: Record<string, string> = { DOG: 'سگ', CAT: 'گربه', BIRD: 'پرنده', OTHER: 'دیگر' };

export function BookingCard({ booking: b }: { booking: ProviderBooking }) {
  const client = useQueryClient();
  const clinic = useAuthStore((s) => s.user?.type) === 'CLINIC';
  const [record, setRecord] = useState(false);
  const change = useMutation({
    mutationFn: (status: string) => api.patch(`/providers/me/bookings/${b.id}`, { status }),
    // The status may have changed elsewhere (the owner cancelled), so reload either way.
    onSettled: () => client.invalidateQueries(),
  });
  const open = b.status === 'PENDING' || b.status === 'CONFIRMED';

  return (
    <li className="space-y-1 rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b>{b.service.name}</b>
        <span className={b.status === 'PENDING' ? 'text-warning' : 'text-neutral-500'}>{statusLabels[b.status]}</span>
      </div>
      <p>
        {dateTime(b.scheduledAt)}
        {b.endsAt && ` تا ${dateTime(b.endsAt)}`}
      </p>
      <p>
        {ownerName(b.user)} · <a href={`tel:${b.user.phone}`} dir="ltr" className="text-accent-600">{b.user.phone}</a> · {toman(b.totalAmount)}
      </p>
      {b.notes && <p className="text-neutral-500">{b.notes}</p>}
      {b.pet && <p>حیوان: {b.pet.name} ({species[b.pet.species] ?? b.pet.species})</p>}
      {clinic && b.pet && (b.status === 'CONFIRMED' || b.status === 'COMPLETED') && (
        <>
          <button type="button" aria-expanded={record} onClick={() => setRecord(!record)} className="text-accent-600">پرونده‌ی حیوان</button>
          {record && <VisitRecords bookingId={b.id} />}
        </>
      )}
      {open && (
        <div className="flex gap-2 pt-2">
          {b.status === 'PENDING' && <Button size="sm" disabled={change.isPending} onClick={() => change.mutate('CONFIRMED')}>تأیید</Button>}
          {b.status === 'CONFIRMED' && <Button size="sm" disabled={change.isPending} onClick={() => change.mutate('COMPLETED')}>انجام شد</Button>}
          <Button size="sm" variant="ghost" disabled={change.isPending}
            onClick={() => window.confirm('این رزرو لغو شود؟') && change.mutate('CANCELLED')}>
            {b.status === 'PENDING' ? 'رد' : 'لغو'}
          </Button>
        </div>
      )}
      {change.isError && <p role="alert" className="text-danger">تغییر وضعیت انجام نشد.</p>}
    </li>
  );
}

export function BookingList({ status, empty }: { status?: string; empty: string }) {
  const { data, isError } = useQuery({
    queryKey: ['/providers/me/bookings', status],
    queryFn: async () =>
      (await api.get<{ data: ProviderBooking[]; total: number }>('/providers/me/bookings', { params: { status, limit: 100 } })).data,
    refetchInterval: 30_000,
  });

  if (isError) return <p className="text-danger">دریافت رزروها انجام نشد.</p>;
  if (!data) return <p>در حال بارگذاری…</p>;
  if (!data.data.length) return <p className="text-sm text-neutral-500">{empty}</p>;
  return (
    <>
      <ul className="space-y-3">{data.data.map((b) => <BookingCard key={b.id} booking={b} />)}</ul>
      {data.total > data.data.length && <p className="text-sm text-neutral-500">فقط ۱۰۰ رزرو آخر نمایش داده می‌شود.</p>}
    </>
  );
}
