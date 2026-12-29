'use client';

import { useState } from 'react';
import { OrderTable } from '@/components/tables/order-table';
import { Pagination } from '@/components/ui/pagination';
import { StatusFilter } from '@/components/ui/status-filter';
import { useList } from '@/lib/use-list';
import type { Order } from '@/lib/types';

const labels: Record<string, string> = { '': 'همه', PENDING: 'در انتظار', PAID: 'پرداخت شده', SHIPPED: 'ارسال شده', DELIVERED: 'تحویل شده', CANCELLED: 'لغو شده' };

export default function Page() {
  const [status, setStatus] = useState('');
  const { data, isPending, isError, page, setPage } = useList<Order>('/admin/orders', status ? { status } : {});

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">سفارش‌ها</h1>
      <StatusFilter statuses={['', 'PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED']} labels={labels} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
      {isError ? <p className="text-danger">دریافت اطلاعات انجام نشد.</p> : <OrderTable orders={data?.data ?? []} loading={isPending} />}
      {data && <Pagination page={page} total={data.total} limit={data.limit} onPageChange={setPage} />}
    </div>
  );
}
