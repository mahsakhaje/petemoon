'use client';

import { Doctor } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import Chat from './Chat';
import Header from './Header';
import Status from './Status';

export default function DoctorChat({ id }: { id: string }) {
  const { data, error } = useApi<Doctor>(`/doctors/${encodeURIComponent(id)}`);

  if (!data) return <Status error={error} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={data.name} back="/online-visit" />
      <Chat storageKey={`chat:${data.id}`} />
    </div>
  );
}
