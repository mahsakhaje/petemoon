'use client';

import Link from 'next/link';
import { useApi } from '@/lib/hooks';
import { ProviderType, routes } from '@/lib/api';
import Gate from '@/components/Gate';
import { card, Empty, Loading } from '@/components/ui';

interface MyReview {
  id: string;
  targetType: 'PROVIDER' | 'DOCTOR' | 'PARK';
  targetId: string;
  providerType: ProviderType | null;
  targetName: string;
  rating: number;
  comment: string | null;
}

export default function Page() {
  return (
    <Gate title="نظرات من" path="/profile/reviews">
      <List />
    </Gate>
  );
}

function List() {
  const { data, error } = useApi<{ data: MyReview[] }>('/users/me/reviews');
  if (!data) return <Loading error={error} />;
  if (data.data.length === 0) return <Empty>هنوز نظری ثبت نکرده‌اید.</Empty>;

  return (
    <>
      {data.data.map((r) => {
        const route = r.targetType === 'PARK' ? 'park' : r.targetType === 'DOCTOR' ? 'doctor' : routes[r.providerType ?? 'CLINIC'];
        return (
          <Link key={r.id} href={`/${route}/${r.targetId}`} className={`${card} p-4 block`}>
            <div className="flex justify-between gap-3">
              <b>{r.targetName}</b>
              <span className="text-amber-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            <p className="text-sm text-ink-soft mt-2">{r.comment}</p>
          </Link>
        );
      })}
    </>
  );
}
