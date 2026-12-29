'use client';

import { ContentManager } from '@/components/content-manager';

export default function Page() {
  return (
    <ContentManager title="مقاله‌ها" listPath="/admin/articles" savePath="/admin/articles" titleKey="title"
      fields={[
        { key: 'title', label: 'عنوان', required: true },
        { key: 'category', label: 'دسته (مثلاً تغذیه، سلامت)', required: true },
        { key: 'summary', label: 'خلاصه', required: true },
        { key: 'content', label: 'متن مقاله', type: 'textarea', required: true },
        { key: 'imageUrl', label: 'آدرس تصویر (اختیاری)' },
        { key: 'isPublished', label: 'منتشر شود', type: 'checkbox' },
      ]}
    />
  );
}
