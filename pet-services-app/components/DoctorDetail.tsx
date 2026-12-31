'use client';

import Link from 'next/link';
import { Doctor } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import Reviews from './Reviews';
import { card, Loading, primary, RatingLine, StickyAction, TopBar } from './ui';

export default function DoctorDetail({ id, initial }: { id: string; initial?: Doctor }) {
  const { data: doctor, error, reload } = useApi<Doctor>(`/doctors/${encodeURIComponent(id)}`, initial);

  if (!doctor) return <Loading error={error} />;

  return (
    <div>
      <TopBar title={doctor.name} />
      <div className="px-6 py-6 space-y-6">
        <div className={`${card} p-5 space-y-1`}>
          {doctor.specialty && <p>{doctor.specialty}</p>}
          <Link href={`/clinic/${doctor.provider?.id}`} className="block text-brand-600">{doctor.provider?.name}</Link>
          <RatingLine rating={doctor.rating} count={doctor.reviewCount} />
        </div>
        <Reviews targetType="DOCTOR" targetId={doctor.id} onChange={reload} />
      </div>
      <StickyAction>
        {/* ویزیت آنلاین در نسخه‌ی اول غیرفعال است */}
        <Link href="/questions" className={`${primary} block text-center`}>پرسش‌های سلامت</Link>
      </StickyAction>
    </div>
  );
}
