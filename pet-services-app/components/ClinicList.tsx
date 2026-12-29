'use client';

import { useState } from 'react';
import Link from 'next/link';
import { clinics } from '@/data/mockData';

const allServices = Array.from(new Set(clinics.flatMap((c) => c.services)));

export default function ClinicList() {
  const [selected, setSelected] = useState<string[]>([]);

  const visible = clinics.filter(
    (c) => selected.length === 0 || selected.some((s) => c.services.includes(s))
  );

  const toggle = (service: string) =>
    setSelected((list) =>
      list.includes(service) ? list.filter((s) => s !== service) : [...list, service]
    );

  const chip = (label: string, pressed: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium ${
        pressed ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="px-6 py-4 bg-white border-b flex gap-2 overflow-x-auto">
        {chip('همه', selected.length === 0, () => setSelected([]))}
        {allServices.map((s) => chip(s, selected.includes(s), () => toggle(s)))}
      </div>

      <div className="px-6 py-6 space-y-4">
        <p className="text-sm text-gray-500">{visible.length.toLocaleString('fa-IR')} کلینیک</p>
        {visible.map((clinic) => (
          <Link key={clinic.id} href={`/clinic/${clinic.id}`} className="block">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow flex">
              <div className="relative w-32 h-32 flex-shrink-0">
                <img src={clinic.image} alt={clinic.name} className="w-full h-full object-cover" />
                {clinic.emergency && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                    اورژانس
                  </div>
                )}
              </div>
              <div className="flex-1 p-4">
                <h3 className="font-bold text-gray-800 mb-2">{clinic.name}</h3>
                <p className="text-xs text-gray-500 mb-2">
                  <span className="text-orange-500 font-medium ml-3">★ {clinic.rating}</span>
                  {clinic.distance}
                </p>
                <p className="text-sm text-gray-600 line-clamp-2">{clinic.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
