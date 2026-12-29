'use client';

import Link from 'next/link';
import { Park } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import ContactActions from './ContactActions';
import FavoriteButton from './FavoriteButton';
import ProviderImage from './ProviderImage';
import Rating from './Rating';
import Reviews from './Reviews';
import Status from './Status';

export default function ParkDetail({ id }: { id: string }) {
  const { data: park, error, reload } = useApi<Park>(`/parks/${encodeURIComponent(id)}`);

  if (!park) return <Status error={error} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-64">
        <ProviderImage url={park.imageUrl} name={park.name} className="w-full h-full" />
        <Link href="/park" className="absolute top-4 right-4 bg-white/90 rounded-full px-3 py-2 shadow-lg" aria-label="بازگشت">→</Link>
        <FavoriteButton type="park" id={park.id} />
      </div>
      <div className="px-6 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">{park.name}</h1>
          <p className="mb-2"><Rating value={park.rating} count={park.reviewCount} /></p>
          <p className="text-gray-600 leading-relaxed">{park.description}</p>
        </div>
        {park.features.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {park.features.map((f) => (
              <div key={f} className="bg-navy-50 rounded-lg p-3 text-sm text-gray-700">{f}</div>
            ))}
          </div>
        )}
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-2 text-sm text-gray-600">
          <p>{park.address}</p>
          <p>{park.hours}</p>
        </div>
        <ContactActions name={park.name} phone={park.contactPhone ?? ''} address={park.address ?? ''} target={`park:${park.id}`} />
        <Reviews targetType="PARK" targetId={park.id} onChange={reload} />
      </div>
    </div>
  );
}
