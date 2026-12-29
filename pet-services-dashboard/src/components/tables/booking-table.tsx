'use client';

import { Booking } from '@/lib/types';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface BookingTableProps {
  bookings: Booking[];
  loading?: boolean;
}

const statusVariant: Record<string, 'default' | 'warning' | 'success' | 'danger' | 'info'> = {
  pending: 'warning',
  confirmed: 'info',
  completed: 'success',
  cancelled: 'danger',
};

const statusLabel: Record<string, string> = {
  pending: 'در انتظار',
  confirmed: 'تأیید شده',
  completed: 'تکمیل شده',
  cancelled: 'لغو شده',
};

export function BookingTable({ bookings, loading }: BookingTableProps) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-[var(--surface-raised)]" />
        ))}
      </div>
    );
  }

  if (!bookings.length) {
    return (
      <div className="py-12 text-center text-sm text-[var(--text-muted)]">
        هیچ رزروی یافت نشد.
      </div>
    );
  }

  return (
    <Table>
      <THead>
        <tr>
          <TH>کاربر</TH>
          <TH>خدمت</TH>
          <TH>ارائه‌دهنده</TH>
          <TH>زمان رزرو</TH>
          <TH>وضعیت</TH>
        </tr>
      </THead>
      <TBody>
        {bookings.map((b) => (
          <TR key={b.id}>
            <TD>{b.user?.phone ?? b.userId}</TD>
            <TD>{b.service?.name ?? b.serviceId}</TD>
            <TD>{b.provider?.name ?? b.providerId}</TD>
            <TD className="tabular-nums">
              {new Date(b.scheduledAt).toLocaleString('fa-IR')}
            </TD>
            <TD>
              <Badge variant={statusVariant[b.status] ?? 'default'}>
                {statusLabel[b.status] ?? b.status}
              </Badge>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
