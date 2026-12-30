'use client';

import { Park } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { distanceText, useArea } from '@/lib/location';
import Actions from './Actions';
import Reviews from './Reviews';
import { BackButton, card, Heartbutton, Loading, Photo, RatingLine } from './ui';

export default function ParkDetail({ id, initial }: { id: string; initial?: Park }) {
  const { data: park, error, reload } = useApi<Park>(`/parks/${encodeURIComponent(id)}`, initial);
  const area = useArea();

  if (!park) return <Loading error={error} />;

  return (
    <div>
      <div className="relative h-64">
        <Photo url={park.imageUrl} className="w-full h-full" />
        <div className="absolute inset-x-4 top-4 flex justify-between">
          <BackButton />
          <Heartbutton type="park" id={park.id} />
        </div>
        <span className="absolute bottom-4 left-5 bg-white rounded-full px-4 py-1.5 text-sm font-bold">پارک</span>
      </div>
      <div className="px-6 py-5 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">{park.name}</h1>
          <RatingLine rating={park.rating} count={park.reviewCount} distance={distanceText(area, park)} />
          <p className="text-ink-soft mt-3 leading-7">{park.description}</p>
        </div>
        <Actions name={park.name} phone={park.contactPhone} address={park.address} lat={park.lat} lng={park.lng} target={`park:${park.id}`} />
        {park.features.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-3">امکانات</h2>
            <div className="flex flex-wrap gap-2">
              {park.features.map((f) => <span key={f} className="bg-white border border-gray-100 rounded-full px-4 py-2 text-sm">{f}</span>)}
            </div>
          </section>
        )}
        <Reviews targetType="PARK" targetId={park.id} onChange={reload} />
        <div className={`${card} p-4 text-sm text-ink-soft space-y-1`}>
          <p>{park.address}</p>
          <p>{park.hours}</p>
        </div>
      </div>
    </div>
  );
}
