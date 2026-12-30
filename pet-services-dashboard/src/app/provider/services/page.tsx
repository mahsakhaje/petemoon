'use client';

import { ContentManager, Field } from '@/components/content-manager';
import { useAuthStore } from '@/store/auth.store';

export default function Page() {
  const type = useAuthStore((s) => s.user?.type);
  const fields: Field[] = [
    { key: 'name', label: 'نام', required: true },
    { key: 'description', label: 'توضیح' },
    { key: 'price', label: type === 'BOARDING' ? 'قیمت هر شب (تومان)' : 'قیمت (تومان)', type: 'number', required: true },
    { key: 'discountPrice', label: 'قیمت با تخفیف (تومان؛ خالی یعنی بدون تخفیف)', type: 'number' as const },
    { key: 'discountUntil', label: 'آخرین روز تخفیف (خالی یعنی تا وقتی خودتان بردارید)', type: 'date' as const },
    ...(type === 'TRAINER' ? [{ key: 'sessions', label: 'تعداد جلسه', type: 'number' as const }] : []),
    ...(type === 'CLINIC' || type === 'TRAINER' ? [{ key: 'duration', label: 'مدت (دقیقه)', type: 'number' as const }] : []),
    { key: 'isActive', label: 'فعال (در اپ نمایش داده شود)', type: 'checkbox' },
  ];

  return (
    <ContentManager title="خدمات و قیمت‌ها" listPath="/providers/me" savePath="/services" titleKey="name" canDelete={false}
      select={(body) => body.services} fields={fields} />
  );
}
