'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Article, Park, Provider, routes } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { card, Photo, TopBar } from '@/components/ui';
import { FavoriteType, toggleFavorite, useFavorites } from '@/lib/favorites';

type Item = { type: FavoriteType; id: string; title: string; subtitle: string; image: string };

const sections: { label: string; types: FavoriteType[] }[] = [
  { label: 'کلینیک‌ها', types: ['clinic'] },
  // پت‌شاپ در نسخه‌ی اول غیرفعال است
  // { label: 'فروشگاه‌ها', types: ['petshop'] },
  { label: 'مربی‌ها', types: ['trainer'] },
  { label: 'مکان‌ها', types: ['park', 'boarding'] },
  { label: 'مقاله‌ها', types: ['education'] },
];

export default function FavoritesPage() {
  const favorites = useFavorites();
  const [active, setActive] = useState<string | null>(null);

  const providers = useApi<{ data: Provider[] }>('/providers?limit=100').data?.data ?? [];
  const parks = useApi<{ data: Park[] }>('/parks').data?.data ?? [];
  const articles = useApi<{ data: Article[] }>('/articles').data?.data ?? [];
  const catalog: Item[] = [
    ...providers.map((p) => ({ type: routes[p.type], id: p.id, title: p.name, subtitle: p.address ?? '', image: p.imageUrl ?? '' })),
    ...parks.map((p) => ({ type: 'park' as const, id: p.id, title: p.name, subtitle: p.address ?? '', image: p.imageUrl ?? '' })),
    ...articles.map((a) => ({ type: 'education' as const, id: a.id, title: a.title, subtitle: a.summary, image: a.imageUrl ?? '' })),
  ];
  const saved = catalog.filter((item) => favorites.includes(`${item.type}:${item.id}`));
  const section = sections.find((s) => s.label === active);
  const visible = section ? saved.filter((item) => section.types.includes(item.type)) : saved;

  const chip = (label: string, value: string | null) => (
    <button
      key={label}
      type="button"
      onClick={() => setActive(value)}
      aria-pressed={active === value}
      className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold ${
        active === value ? 'bg-brand-500 text-white' : 'bg-white'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <TopBar title="علاقه‌مندی‌ها" />
      <div className="px-5 py-4 flex gap-2 overflow-x-auto no-scrollbar">
        {chip('همه', null)}
        {sections.map((s) => chip(s.label, s.label))}
      </div>

      {visible.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-4xl mb-3">🤍</p>
          <p className="font-bold mb-1">هنوز چیزی ذخیره نشده است</p>
          <p className="text-sm text-ink-soft">با دکمه‌ی قلب، موارد دلخواه را ذخیره کنید.</p>
        </div>
      ) : (
        <ul className="px-5 pb-6 space-y-3">
          {visible.map((item) => (
            <li key={`${item.type}:${item.id}`} className={`${card} p-3 flex items-center gap-3`}>
              <Link href={`/${item.type}/${item.id}`} className="flex flex-1 min-w-0 items-center gap-3">
                <Photo url={item.image || null} className="w-20 h-20 rounded-2xl shrink-0" />
                <span className="min-w-0">
                  <b className="block truncate">{item.title}</b>
                  <span className="block text-sm text-ink-soft line-clamp-2">{item.subtitle}</span>
                </span>
              </Link>
              <button type="button" onClick={() => toggleFavorite(item.type, item.id)} className="text-sm text-coral-700 shrink-0" aria-label={`حذف ${item.title}`}>
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
