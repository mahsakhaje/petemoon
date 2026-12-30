'use client';

import { ContentManager } from '@/components/content-manager';

export default function Page() {
  return (
    <ContentManager title="پارک‌ها" listPath="/parks" savePath="/admin/parks" titleKey="name"
      fields={[
        { key: 'name', label: 'نام', required: true },
        { key: 'description', label: 'توضیح', type: 'textarea' },
        { key: 'address', label: 'نشانی' },
        { key: 'contactPhone', label: 'تلفن' },
        { key: 'hours', label: 'ساعت کار' },
        { key: 'features', label: 'امکانات (هر مورد در یک خط)', type: 'list' },
        { key: 'lat', label: 'عرض جغرافیایی (مثلاً 35.757)', type: 'number' },
        { key: 'lng', label: 'طول جغرافیایی (مثلاً 51.41)', type: 'number' },
        { key: 'imageUrl', label: 'آدرس تصویر (اختیاری)' },
      ]}
    />
  );
}
