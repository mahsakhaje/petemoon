'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { BookingTable } from '@/components/tables/booking-table';
import { Pagination } from '@/components/ui/pagination';
import { StatusFilter } from '@/components/ui/status-filter';
import { useList } from '@/lib/use-list';
import type { Booking } from '@/lib/types';

const labels: Record<string, string> = { '': 'همه', PENDING: 'در انتظار', CONFIRMED: 'تأیید شده', COMPLETED: 'تکمیل شده', CANCELLED: 'لغو شده' };

export default function Page() {
  const [status, setStatus] = useState('');
  const { data, isPending, isError, page, setPage } = useList<Booking>('/admin/bookings', status ? { status } : {});

  const client = useQueryClient();
  const change = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/admin/bookings/${id}`, { status }),
    onSuccess: () => client.invalidateQueries(),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">رزروها</h1>
      <StatusFilter statuses={['', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']} labels={labels} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
      {change.isError && <p className="text-danger">تغییر وضعیت انجام نشد.</p>}
      {isError ? <p className="text-danger">دریافت اطلاعات انجام نشد.</p> : <BookingTable bookings={data?.data ?? []} loading={isPending} onStatus={(id, status) => change.mutate({ id, status })} />}
      {data && <Pagination page={page} total={data.total} limit={data.limit} onPageChange={setPage} />}
    </div>
  );
}
