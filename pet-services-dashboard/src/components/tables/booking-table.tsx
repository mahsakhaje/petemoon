'use client';

import { Booking } from '@/lib/types';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface BookingTableProps {
  bookings: Booking[];
  loading?: boolean;
  onStatus: (id: string, status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED') => void;
}

const statusVariant: Record<string, 'default' | 'warning' | 'success' | 'danger' | 'info'> = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  COMPLETED: 'success',
  CANCELLED: 'danger',
};

const statusLabel: Record<string, string> = {
  PENDING: 'در انتظار',
  CONFIRMED: 'تأیید شده',
  COMPLETED: 'تکمیل شده',
  CANCELLED: 'لغو شده',
};

export function BookingTable({ bookings, loading, onStatus }: BookingTableProps) {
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
          <TH>عملیات</TH>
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
            <TD>
              <div className="flex gap-2">
                {b.status === 'PENDING' && <Button size="sm" onClick={() => onStatus(b.id, 'CONFIRMED')}>تأیید</Button>}
                {b.status === 'CONFIRMED' && <Button size="sm" variant="secondary" onClick={() => onStatus(b.id, 'COMPLETED')}>انجام شد</Button>}
                {(b.status === 'PENDING' || b.status === 'CONFIRMED') && <Button size="sm" variant="ghost" onClick={() => onStatus(b.id, 'CANCELLED')}>لغو</Button>}
              </div>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
