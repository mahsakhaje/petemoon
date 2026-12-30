'use client';

import Link from 'next/link';
import { Article } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { readMinutes } from '@/lib/format';
import { BackButton, fa, Heartbutton, Loading, Photo, primary } from './ui';

export default function ArticleDetail({ id, initial }: { id: string; initial?: Article }) {
  const { data: article, error } = useApi<Article>(`/articles/${encodeURIComponent(id)}`, initial);

  if (!article) return <Loading error={error} />;

  return (
    <div>
      <div className="relative h-60">
        <Photo url={article.imageUrl} className="w-full h-full" />
        <div className="absolute inset-x-4 top-4 flex justify-between">
          <BackButton fallback="/explore" />
          <Heartbutton type="education" id={article.id} />
        </div>
      </div>
      <article className="px-6 py-6 space-y-4">
        <p className="text-sm text-ink-soft"><b className="text-coral-500">{article.category}</b> · {fa(readMinutes(article.content))} دقیقه مطالعه</p>
        <h1 className="text-2xl font-bold">{article.title}</h1>
        <p className="bg-brand-50 rounded-2xl p-4">{article.summary}</p>
        <p className="leading-8 whitespace-pre-line">{article.content}</p>
        <p className="text-sm text-coral-700 bg-coral-50 rounded-2xl p-4">
          این مطلب آموزشی است و جای تشخیص دامپزشک را نمی‌گیرد. اگر حیوان شما تنگی نفس، تشنج، خونریزی، مسمومیت یا
          بی‌حالی شدید دارد، فوراً با دامپزشک تماس بگیرید.
        </p>
        <Link href="/search?type=CLINIC" className={`${primary} block text-center`}>دیدن کلینیک‌ها</Link>
      </article>
    </div>
  );
}
