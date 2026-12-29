'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Provider, ProviderType, routes } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import ProviderImage from './ProviderImage';
import Status from './Status';
import Rating from './Rating';

const titles: Record<ProviderType, string> = {
  CLINIC: 'کلینیک‌های دامپزشکی',
  SHOP: 'پت‌شاپ‌ها',
  BOARDING: 'پانسیون‌ها',
  TRAINER: 'مربی‌ها',
};

export default function ProviderList({ type }: { type: ProviderType }) {
  const { data, error } = useApi<{ data: Provider[] }>(`/providers?type=${type}&limit=100`);
  const [selected, setSelected] = useState<string[]>([]);

  const all = data?.data ?? [];
  const services = Array.from(new Set(all.flatMap((p) => p.services.map((s) => s.name))));
  const visible = all.filter(
    (p) => selected.length === 0 || p.services.some((s) => selected.includes(s.name))
  );

  const toggle = (name: string) =>
    setSelected((list) => (list.includes(name) ? list.filter((s) => s !== name) : [...list, name]));

  const chip = (label: string, pressed: boolean, onClick: () => void) => (
    <button key={label} type="button" onClick={onClick} aria-pressed={pressed}
      className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium ${pressed ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}>
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6 flex items-center sticky top-0 z-10">
        <Link href="/" className="ml-4" aria-label="بازگشت">→</Link>
        <h1 className="text-xl font-bold">{titles[type]}</h1>
      </div>

      {!data ? (
        <Status error={error} />
      ) : (
        <>
          {type === 'CLINIC' && (
            <div className="px-6 py-4 bg-white border-b flex gap-2 overflow-x-auto">
              {chip('همه', selected.length === 0, () => setSelected([]))}
              {services.map((s) => chip(s, selected.includes(s), () => toggle(s)))}
            </div>
          )}
          <div className="px-6 py-6 space-y-4">
            {visible.length === 0 && <p className="text-center text-sm text-gray-500">موردی پیدا نشد.</p>}
            {visible.map((p) => (
              <Link key={p.id} href={`/${routes[p.type]}/${p.id}`} className="bg-white rounded-xl shadow-sm overflow-hidden flex">
                <ProviderImage url={p.imageUrl} name={p.name} className="w-32 h-32 flex-shrink-0" />
                <div className="flex-1 min-w-0 p-4">
                  <h3 className="font-bold text-gray-800 mb-1">{p.name}</h3>
                  <p className="mb-1"><Rating value={p.rating} count={p.reviewCount} /></p>
                  <p className="text-sm text-gray-600 line-clamp-2">{p.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
