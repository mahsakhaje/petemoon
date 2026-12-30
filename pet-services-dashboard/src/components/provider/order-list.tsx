'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { statusLabels } from '@/components/bars';
import { dateTime, ownerName, toman } from '@/lib/provider';

interface Order {
  id: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  notes: string | null;
  user: { name: string; phone: string };
  items: { id: string; quantity: number; service: { name: string } }[];
}

export function OrderList({ status, empty }: { status?: string; empty: string }) {
  const client = useQueryClient();
  const { data, isError } = useQuery({
    queryKey: ['/providers/me/orders', status],
    queryFn: async () => (await api.get<{ data: Order[] }>('/providers/me/orders', { params: { status, limit: 100 } })).data.data,
    refetchInterval: 30_000,
  });
  const change = useMutation({
    mutationFn: ({ id, next }: { id: string; next: string }) => api.patch(`/providers/me/orders/${id}`, { status: next }),
    onSettled: () => client.invalidateQueries(),
  });

  if (isError) return <p className="text-danger">دریافت سفارش‌ها انجام نشد.</p>;
  if (!data) return <p>در حال بارگذاری…</p>;
  if (!data.length) return <p className="text-sm text-neutral-500">{empty}</p>;
  return (
    <ul className="space-y-3">
      {change.isError && <li role="alert" className="text-sm text-danger">تغییر وضعیت انجام نشد.</li>}
      {data.map((o) => (
        <li key={o.id} className="space-y-1 rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
          <div className="flex flex-wrap justify-between gap-2">
            <b>{o.items.map((i) => `${i.service.name} × ${i.quantity.toLocaleString('fa-IR')}`).join('، ')}</b>
            <span className={o.status === 'PENDING' ? 'text-warning' : 'text-neutral-500'}>{statusLabels[o.status]}</span>
          </div>
          <p>{dateTime(o.createdAt)} · {toman(o.totalAmount)}</p>
          <p>{ownerName(o.user)} · <a href={`tel:${o.user.phone}`} dir="ltr" className="text-accent-600">{o.user.phone}</a></p>
          {o.notes && <p className="text-neutral-500">{o.notes}</p>}
          <div className="flex gap-2 pt-2">
            {(o.status === 'PENDING' || o.status === 'PAID') && <Button size="sm" onClick={() => change.mutate({ id: o.id, next: 'SHIPPED' })}>ارسال شد</Button>}
            {o.status === 'SHIPPED' && <Button size="sm" onClick={() => change.mutate({ id: o.id, next: 'DELIVERED' })}>تحویل شد</Button>}
            {o.status === 'PENDING' && (
              <Button size="sm" variant="ghost" onClick={() => window.confirm('این سفارش لغو شود؟') && change.mutate({ id: o.id, next: 'CANCELLED' })}>لغو</Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
