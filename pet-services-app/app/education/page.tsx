'use client';

import { useState } from 'react';
import Link from 'next/link';
import ProviderImage from '@/components/ProviderImage';
import Status from '@/components/Status';
import { Article } from '@/lib/api';
import { useApi } from '@/lib/hooks';

export default function EducationPage() {
  const { data, error } = useApi<{ data: Article[] }>('/articles');
  const [category, setCategory] = useState<string | null>(null);
  const all = data?.data ?? [];
  const categories = Array.from(new Set(all.map((a) => a.category)));

  const chip = (label: string, value: string | null) => (
    <button key={label} type="button" onClick={() => setCategory(value)} aria-pressed={category === value}
      className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium ${category === value ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}>
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6">
        <h1 className="text-xl font-bold">مطالب آموزشی</h1>
      </div>
      {!data ? (
        <Status error={error} />
      ) : (
        <>
          <div className="px-6 py-4 bg-white border-b flex gap-2 overflow-x-auto">
            {chip('همه', null)}
            {categories.map((c) => chip(c, c))}
          </div>
          <div className="px-6 py-6 space-y-3">
            {all.length === 0 && <p className="text-center text-sm text-gray-500">هنوز مقاله‌ای منتشر نشده است.</p>}
            {all.filter((a) => !category || a.category === category).map((a) => (
              <Link key={a.id} href={`/education/${a.id}`} className="bg-white rounded-xl shadow-sm overflow-hidden flex">
                <ProviderImage url={a.imageUrl} name={a.title} className="w-24 h-24 flex-shrink-0" />
                <div className="p-3 min-w-0">
                  <h2 className="font-bold text-gray-800 line-clamp-1">{a.title}</h2>
                  <p className="text-sm text-gray-600 line-clamp-2">{a.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
