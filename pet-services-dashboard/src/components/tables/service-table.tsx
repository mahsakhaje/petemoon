'use client';
import { Service } from '@/lib/types';
import { Table,THead,TBody,TR,TH,TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
interface ServiceTableProps { services: Service[]; loading?: boolean; }
export function ServiceTable({services,loading}: ServiceTableProps) {
 if (loading) return <div className="space-y-2">{Array.from({length:5}).map((_,i)=><div key={i} className="h-12 animate-pulse rounded-lg bg-[var(--surface-raised)]" />)}</div>;
 if (!services.length) return <div className="py-12 text-center text-sm text-[var(--text-muted)]">هیچ خدمتی یافت نشد.</div>;
 return <Table><THead><tr><TH>نام</TH><TH>ارائه‌دهنده</TH><TH>قیمت (تومان)</TH><TH>مدت (دقیقه)</TH><TH>وضعیت</TH></tr></THead><TBody>{services.map(s=><TR key={s.id}><TD className="font-medium">{s.name}</TD><TD>{s.provider?.name ?? s.providerId}</TD><TD className="tabular-nums">{formatCurrency(s.price)}</TD><TD className="tabular-nums">{s.duration}</TD><TD><Badge variant={s.isActive?'success':'danger'}>{s.isActive?'فعال':'غیرفعال'}</Badge></TD></TR>)}</TBody></Table>;
}
