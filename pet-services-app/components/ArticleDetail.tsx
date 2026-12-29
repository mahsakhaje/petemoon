'use client';

import Link from 'next/link';
import { Article } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import FavoriteButton from './FavoriteButton';
import ProviderImage from './ProviderImage';
import Status from './Status';

export default function ArticleDetail({ id }: { id: string }) {
  const { data: article, error } = useApi<Article>(`/articles/${encodeURIComponent(id)}`);

  if (!article) return <Status error={error} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-56">
        <ProviderImage url={article.imageUrl} name={article.title} className="w-full h-full" />
        <Link href="/education" className="absolute top-4 right-4 bg-white/90 rounded-full px-3 py-2 shadow-lg" aria-label="بازگشت">→</Link>
        <FavoriteButton type="education" id={article.id} />
      </div>
      <article className="px-6 py-6 space-y-4">
        <p className="text-sm text-gray-500">{article.category} • {new Date(article.createdAt).toLocaleDateString('fa-IR')}</p>
        <h1 className="text-2xl font-bold text-gray-800">{article.title}</h1>
        <p className="bg-navy-50 rounded-lg p-4 text-gray-700">{article.summary}</p>
        <p className="text-gray-700 leading-8 whitespace-pre-line">{article.content}</p>
        <p className="text-sm text-orange-800 bg-orange-50 rounded-lg p-3">
          این مطلب آموزشی است و جای تشخیص دامپزشک را نمی‌گیرد. اگر حیوان شما تنگی نفس، تشنج، خونریزی، مسمومیت یا
          بی‌حالی شدید دارد، فوراً با دامپزشک تماس بگیرید.
        </p>
        <Link href="/clinic" className="block bg-navy-700 text-white text-center rounded-xl py-3 font-medium">
          دیدن کلینیک‌ها
        </Link>
      </article>
    </div>
  );
}
