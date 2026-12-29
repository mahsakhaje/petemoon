'use client';

import Link from 'next/link';
import { Park } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import ProviderImage from './ProviderImage';
import Rating from './Rating';
import Status from './Status';

export default function ParkList({ limit }: { limit?: number }) {
  const { data, error } = useApi<{ data: Park[] }>('/parks');

  if (!data) return <Status error={error} />;

  return (
    <div className="space-y-3">
      {data.data.slice(0, limit).map((p) => (
        <Link key={p.id} href={`/park/${p.id}`} className="bg-white rounded-xl shadow-sm overflow-hidden flex">
          <ProviderImage url={p.imageUrl} name={p.name} className="w-24 h-24 flex-shrink-0" />
          <div className="p-3 min-w-0">
            <h3 className="font-bold text-gray-800">{p.name}</h3>
            <Rating value={p.rating} count={p.reviewCount} />
            <p className="text-sm text-gray-600 line-clamp-1">{p.address}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
