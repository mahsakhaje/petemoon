'use client';

import { ContentManager } from '@/components/content-manager';

export default function Page() {
  return (
    <ContentManager title="پزشکان کلینیک" listPath="/providers/me/doctors" savePath="/providers/me/doctors" titleKey="name" canDelete={false}
      fields={[
        { key: 'name', label: 'نام', required: true },
        { key: 'specialty', label: 'تخصص' },
        { key: 'isActive', label: 'فعال (در اپ نمایش داده شود)', type: 'checkbox' },
      ]}
    />
  );
}
