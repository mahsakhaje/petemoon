import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArticleDetail from '@/components/ArticleDetail';
import JsonLd from '@/components/JsonLd';
import type { Article } from '@/lib/api';
import { fetchPublic } from '@/lib/server';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ id: string }> };
// count=0: building the page is not a reader, so it adds no view.
const load = (id: string) => fetchPublic<Article>(`/articles/${encodeURIComponent(id)}?count=0`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const a = await load(id);
  return a ? pageMeta(a.title, a.summary, `/education/${a.id}`, a.imageUrl) : { title: 'مقاله' };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const a = await load(id);
  if (a === null) notFound();
  return (
    <>
      {a && <JsonLd data={{ '@type': 'Article', headline: a.title, description: a.summary, datePublished: a.createdAt, ...(a.imageUrl ? { image: a.imageUrl } : {}) }} />}
      <ArticleDetail id={id} initial={a ?? undefined} />
    </>
  );
}
