'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, Eye } from 'lucide-react';
import { Article } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { readMinutes } from '@/lib/format';
import { card, Empty, fa, Loading, PageHeader, Photo, SectionTitle } from '@/components/ui';

export default function Explore({ initial }: { initial?: { data: Article[] } }) {
  const { data, error } = useApi<{ data: Article[] }>('/articles', initial);
  const [category, setCategory] = useState('');
  const all = data?.data ?? [];
  const categories = ['', ...Array.from(new Set(all.map((a) => a.category)))];
  const list = all.filter((a) => !category || a.category === category);
  // The most read article is featured; the rest stay in date order.
  const featured = [...list].sort((a, b) => b.views - a.views)[0];

  return (
    <div>
      <PageHeader title="کاوش" subtitle="دانستنی‌ها و مراقبت از حیوان خانگی" />
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-6 py-5">
            {categories.map((c) => (
              <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold border ${category === c ? 'bg-brand-500 border-brand-500 text-white' : 'bg-white border-gray-100'}`}>
                {c || 'همه'}
              </button>
            ))}
          </div>
          <div className="px-6 pb-6 space-y-6">
            {!featured && <Empty>هنوز مقاله‌ای منتشر نشده است.</Empty>}
            {featured && (
              <Link href={`/education/${featured.id}`} className={`${card} block overflow-hidden`}>
                <div className="relative">
                  <Photo url={featured.imageUrl} className="w-full h-52" />
                  <span className="absolute top-4 left-4 bg-brand-500 text-white rounded-xl px-3 py-1 text-sm font-bold">{featured.category}</span>
                </div>
                <div className="p-5">
                  <h2 className="font-bold text-lg mb-2">{featured.title}</h2>
                  <p className="flex gap-4 text-sm text-ink-faint">
                    <span className="flex items-center gap-1"><Clock size={16} /> {fa(readMinutes(featured.content))} دقیقه</span>
                    <span className="flex items-center gap-1"><Eye size={16} /> {fa(featured.views)} بازدید</span>
                  </p>
                </div>
              </Link>
            )}
            {list.length > 1 && (
              <section className="space-y-3">
                <SectionTitle>جدیدترین مقالات</SectionTitle>
                {list.filter((a) => a.id !== featured.id).map((a) => (
                  <Link key={a.id} href={`/education/${a.id}`} className={`${card} p-3 flex items-center gap-4`}>
                    <Photo url={a.imageUrl} className="w-24 h-24 rounded-2xl shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-coral-500">{a.category}</span>
                      <b className="block">{a.title}</b>
                      <span className="text-sm text-ink-faint">{fa(readMinutes(a.content))} دقیقه مطالعه</span>
                    </span>
                  </Link>
                ))}
              </section>
            )}
          </div>
        </>
      )}
    </div>
  );
}
