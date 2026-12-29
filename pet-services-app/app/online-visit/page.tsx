'use client';

import Link from 'next/link';
import Header from '@/components/Header';
import Rating from '@/components/Rating';
import Status from '@/components/Status';
import { Doctor } from '@/lib/api';
import { useApi } from '@/lib/hooks';

export default function OnlineVisitPage() {
  const { data, error } = useApi<{ data: Doctor[] }>('/doctors');

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="ویزیت آنلاین" />
      <div className="px-6 py-6 space-y-3">
        <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3">
          در موارد اورژانسی منتظر گفت‌وگوی آنلاین نمانید و با کلینیک تماس بگیرید.
        </p>
        {!data && <Status error={error} />}
        {data?.data.map((d) => (
          <div key={d.id} className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between gap-3">
            <Link href={`/doctor/${d.id}`}>
              <p className="font-bold text-gray-800">{d.name}</p>
              <p className="text-sm text-gray-600">{d.provider?.name}</p>
              <Rating value={d.rating} count={d.reviewCount} />
            </Link>
            <Link href={`/online-visit/chat/${d.id}`} className="flex-shrink-0 bg-orange-500 text-white rounded-xl px-4 py-2 text-sm font-medium">
              شروع گفت‌وگو
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
