'use client';

import Link from 'next/link';
import { Doctor } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import Header from './Header';
import Rating from './Rating';
import Reviews from './Reviews';
import Status from './Status';

export default function DoctorDetail({ id }: { id: string }) {
  const { data: doctor, error, reload } = useApi<Doctor>(`/doctors/${encodeURIComponent(id)}`);

  if (!doctor) return <Status error={error} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={doctor.name} back={`/clinic/${doctor.provider?.id}`} />
      <div className="px-6 py-6 space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-1">
          {doctor.specialty && <p className="text-gray-800">{doctor.specialty}</p>}
          <p className="text-sm text-gray-600">{doctor.provider?.name}</p>
          <Rating value={doctor.rating} count={doctor.reviewCount} />
        </div>
        <Link href={`/online-visit/chat/${doctor.id}`} className="block text-center bg-orange-500 text-white rounded-xl py-3 font-medium">
          شروع گفت‌وگو
        </Link>
        <Reviews targetType="DOCTOR" targetId={doctor.id} onChange={reload} />
      </div>
    </div>
  );
}
