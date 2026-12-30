'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ContentManager } from '@/components/content-manager';

export default function Page() {
  const { data } = useQuery({
    queryKey: ['clinics'],
    queryFn: async () =>
      (await api.get<{ data: { id: string; name: string }[] }>('/providers', { params: { type: 'CLINIC', limit: 100 } })).data.data,
  });

  return (
    <ContentManager title="پزشکان" listPath="/doctors" savePath="/admin/doctors" titleKey="name"
      fields={[
        { key: 'providerId', label: 'کلینیک', type: 'select', required: true, options: data?.map((c) => ({ value: c.id, label: c.name })) },
        { key: 'name', label: 'نام پزشک', required: true },
        { key: 'specialty', label: 'تخصص' },
        { key: 'isActive', label: 'فعال (در اپ نمایش داده شود)', type: 'checkbox' },
      ]}
    />
  );
}
