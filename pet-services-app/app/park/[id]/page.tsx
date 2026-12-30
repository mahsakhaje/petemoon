import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import ParkDetail from '@/components/ParkDetail';
import type { Park } from '@/lib/api';
import { providerData } from '@/lib/jsonld';
import { fetchPublic } from '@/lib/server';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ id: string }> };
const load = (id: string) => fetchPublic<Park>(`/parks/${encodeURIComponent(id)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await load(id);
  return p ? pageMeta(`${p.name} | پارک مناسب حیوانات`, p.description || p.address, `/park/${p.id}`, p.imageUrl) : { title: 'پارک' };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const p = await load(id);
  if (p === null) notFound();
  return (
    <>
      {p && <JsonLd data={providerData(p, 'Park', `/park/${p.id}`)} />}
      <ParkDetail id={id} initial={p ?? undefined} />
    </>
  );
}
