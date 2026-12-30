'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Documents } from '@/components/documents';
import { ContentManager } from '@/components/content-manager';
import { ProfileForm } from '@/components/profile-form';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const path = `/admin/providers/${id}`;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href="/providers" className="text-sm text-accent-600">→ همه‌ی ارائه‌دهندگان</Link>
      <Documents listPath={`${path}/documents`} filePath="/admin/documents" canEdit={false} />
      <Approval path={path} />
      <ProfileForm path={path} />

      <ContentManager title="خدمات، دوره‌ها و تعرفه‌ها" listPath={path} savePath={`${path}/services`} updatePath="/admin/services" titleKey="name" canDelete={false}
        select={(body) => body.services}
        fields={[
          { key: 'name', label: 'نام', required: true },
          { key: 'description', label: 'توضیح' },
          { key: 'price', label: 'قیمت (تومان)', type: 'number', required: true },
          { key: 'discountPrice', label: 'قیمت با تخفیف (تومان؛ خالی یعنی بدون تخفیف)', type: 'number' },
          { key: 'discountUntil', label: 'آخرین روز تخفیف (خالی یعنی تا وقتی خودتان بردارید)', type: 'date' },
          { key: 'sessions', label: 'تعداد جلسه (دوره‌ی مربی)', type: 'number' },
          { key: 'isActive', label: 'فعال', type: 'checkbox' },
        ]}
      />
    </div>
  );
}

function Approval({ path }: { path: string }) {
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: [path, 'profile'], queryFn: async () => (await api.get<{ isApproved: boolean }>(path)).data });
  const approve = useMutation({
    mutationFn: () => api.patch(`${path}/approve`),
    onSuccess: () => client.invalidateQueries({ queryKey: [path] }),
  });
  if (!data) return null;
  if (data.isApproved) return <p className="text-sm text-success">این مرکز تأیید شده است.</p>;
  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => window.confirm('مدارک را بررسی کرده‌اید و مرکز تأیید شود؟') && approve.mutate()} disabled={approve.isPending}>
        تأیید مرکز
      </Button>
      {approve.isError && <p className="text-sm text-danger">تأیید نشد.</p>}
    </div>
  );
}
