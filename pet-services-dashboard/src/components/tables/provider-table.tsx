'use client';

import { Provider } from '@/lib/types';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ProviderTableProps {
  providers: Provider[];
  onApprove: (id: string) => void;
  onToggle: (id: string) => void;
  loading?: boolean;
}

const typeLabels: Record<string, string> = { CLINIC: 'کلینیک', SHOP: 'پت‌شاپ', TRAINER: 'مربی', BOARDING: 'پانسیون' };

export function ProviderTable({ providers, onApprove, onToggle, loading }: ProviderTableProps) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-[var(--surface-raised)]" />
        ))}
      </div>
    );
  }

  if (!providers.length) {
    return (
      <div className="py-12 text-center text-sm text-[var(--text-muted)]">
        هیچ ارائه‌دهنده‌ای یافت نشد.
      </div>
    );
  }

  return (
    <Table>
      <THead>
        <tr>
          <TH>نام</TH>
          <TH>نوع</TH>
          <TH>تلفن</TH>
          <TH>وضعیت تأیید</TH>
          <TH>وضعیت فعالیت</TH>
          <TH>عملیات</TH>
        </tr>
      </THead>
      <TBody>
        {providers.map((p) => (
          <TR key={p.id}>
            <TD className="font-medium">{p.name}</TD>
            <TD>{typeLabels[p.type] ?? p.type}</TD>
            <TD className="tabular-nums">{p.phone}</TD>
            <TD>
              <Badge variant={p.isApproved ? 'success' : 'warning'}>
                {p.isApproved ? 'تأیید شده' : 'در انتظار'}
              </Badge>
            </TD>
            <TD>
              <Badge variant={p.isActive ? 'success' : 'danger'}>
                {p.isActive ? 'فعال' : 'غیرفعال'}
              </Badge>
            </TD>
            <TD>
              <div className="flex items-center gap-2">
                <Link href={`/providers/${p.id}`} className="text-sm font-medium text-accent-600">ویرایش</Link>
                {!p.isApproved && (
                  <Button size="sm" variant="primary" onClick={() => onApprove(p.id)}>
                    تأیید
                  </Button>
                )}
                <Button
                  size="sm"
                  variant={p.isActive ? 'danger' : 'secondary'}
                  onClick={() => onToggle(p.id)}
                >
                  {p.isActive ? 'غیرفعال' : 'فعال‌سازی'}
                </Button>
              </div>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
