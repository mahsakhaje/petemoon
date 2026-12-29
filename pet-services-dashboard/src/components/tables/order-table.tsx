'use client';

import { Order } from '@/lib/types';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';

interface OrderTableProps {
  orders: Order[];
  loading?: boolean;
}

const statusVariant: Record<string, 'default' | 'warning' | 'success' | 'danger' | 'info'> = {
  PENDING: 'warning',
  PAID: 'success',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

const statusLabel: Record<string, string> = {
  PENDING: 'در انتظار',
  PAID: 'پرداخت شده',
  SHIPPED: 'ارسال شده',
  DELIVERED: 'تحویل شده',
  CANCELLED: 'لغو شده',
};

export function OrderTable({ orders, loading }: OrderTableProps) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-[var(--surface-raised)]" />
        ))}
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="py-12 text-center text-sm text-[var(--text-muted)]">
        هیچ سفارشی یافت نشد.
      </div>
    );
  }

  return (
    <Table>
      <THead>
        <tr>
          <TH>کاربر</TH>
          <TH>مبلغ (تومان)</TH>
          <TH>وضعیت</TH>
          <TH>تاریخ</TH>
        </tr>
      </THead>
      <TBody>
        {orders.map((o) => (
          <TR key={o.id}>
            <TD>{o.user?.phone ?? o.userId}</TD>
            <TD className="tabular-nums">
              {formatCurrency(o.totalAmount)}
            </TD>
            <TD>
              <Badge variant={statusVariant[o.status] ?? 'default'}>
                {statusLabel[o.status] ?? o.status}
              </Badge>
            </TD>
            <TD className="tabular-nums">
              {new Date(o.createdAt).toLocaleString('fa-IR')}
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
