'use client';

import { useState } from 'react';
import Link from 'next/link';
import { educationalPosts, parks } from '@/data/mockData';
import { Provider, routes } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import ProviderImage from '@/components/ProviderImage';
import { FavoriteType, toggleFavorite, useFavorites } from '@/lib/favorites';

type Item = { type: FavoriteType; id: number | string; title: string; subtitle: string; image: string };

const places = (type: FavoriteType, list: { id: number; name: string; address: string; image: string }[]): Item[] =>
  list.map((x) => ({ type, id: x.id, title: x.name, subtitle: x.address, image: x.image }));

const catalog: Item[] = [
  ...places('park', parks),
  ...educationalPosts.map((p) => ({
    type: 'education' as const,
    id: p.id,
    title: p.title,
    subtitle: p.summary,
    image: p.image,
  })),
];

const sections: { label: string; types: FavoriteType[] }[] = [
  { label: 'کلینیک‌ها', types: ['clinic'] },
  { label: 'فروشگاه‌ها', types: ['petshop'] },
  { label: 'مربی‌ها', types: ['trainer'] },
  { label: 'مکان‌ها', types: ['park', 'boarding'] },
  { label: 'مقاله‌ها', types: ['education'] },
];

export default function FavoritesPage() {
  const favorites = useFavorites();
  const [active, setActive] = useState<string | null>(null);

  const { data } = useApi<{ data: Provider[] }>('/providers?limit=100');
  const providers: Item[] = (data?.data ?? [])
    .filter((p) => routes[p.type])
    .map((p) => ({ type: routes[p.type], id: p.id, title: p.name, subtitle: p.address ?? '', image: p.imageUrl ?? '' }));
  const saved = [...providers, ...catalog].filter((item) => favorites.includes(`${item.type}:${item.id}`));
  const section = sections.find((s) => s.label === active);
  const visible = section ? saved.filter((item) => section.types.includes(item.type)) : saved;

  const chip = (label: string, value: string | null) => (
    <button
      key={label}
      type="button"
      onClick={() => setActive(value)}
      aria-pressed={active === value}
      className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium ${
        active === value ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6 flex items-center">
        <Link href="/profile" className="ml-4" aria-label="بازگشت">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        <h1 className="text-xl font-bold">علاقه‌مندی‌ها</h1>
      </div>

      <div className="px-6 py-4 bg-white border-b flex gap-2 overflow-x-auto">
        {chip('همه', null)}
        {sections.map((s) => chip(s.label, s.label))}
      </div>

      {visible.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-4xl mb-3">🤍</p>
          <p className="font-medium text-gray-800 mb-1">هنوز چیزی ذخیره نشده است</p>
          <p className="text-sm text-gray-500 mb-6">
            {active === 'مربی‌ها'
              ? 'بخش مربی‌ها به‌زودی اضافه می‌شود.'
              : 'با دکمه‌ی قلب در صفحه‌ی جزئیات، موارد دلخواه را ذخیره کنید.'}
          </p>
          <Link href="/" className="inline-block bg-orange-500 text-white rounded-xl px-6 py-3 font-medium">
            رفتن به صفحه‌ی اصلی
          </Link>
        </div>
      ) : (
        <ul className="px-6 py-6 space-y-3">
          {visible.map((item) => (
            <li key={`${item.type}:${item.id}`} className="bg-white rounded-xl shadow-sm flex overflow-hidden">
              <Link href={`/${item.type}/${item.id}`} className="flex flex-1 min-w-0">
                <ProviderImage url={item.image || null} name="" className="w-24 h-24 flex-shrink-0" />
                <div className="p-3 min-w-0">
                  <h2 className="font-bold text-gray-800 line-clamp-1">{item.title}</h2>
                  <p className="text-sm text-gray-600 line-clamp-2">{item.subtitle}</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => toggleFavorite(item.type, item.id)}
                className="px-3 text-sm text-red-600"
                aria-label={`حذف ${item.title}`}
              >
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
