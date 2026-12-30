'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ContentManager } from '@/components/content-manager';
import { ProfileForm } from '@/components/profile-form';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const path = `/admin/providers/${id}`;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href="/providers" className="text-sm text-accent-600">→ همه‌ی ارائه‌دهندگان</Link>
      <ProfileForm path={path} />

      <ContentManager title="خدمات، دوره‌ها و تعرفه‌ها" listPath={path} savePath={`${path}/services`} updatePath="/admin/services" titleKey="name" canDelete={false}
        select={(body) => body.services}
        fields={[
          { key: 'name', label: 'نام', required: true },
          { key: 'description', label: 'توضیح' },
          { key: 'price', label: 'قیمت (تومان)', type: 'number', required: true },
          { key: 'sessions', label: 'تعداد جلسه (دوره‌ی مربی)', type: 'number' },
          { key: 'isActive', label: 'فعال', type: 'checkbox' },
        ]}
      />
    </div>
  );
}
