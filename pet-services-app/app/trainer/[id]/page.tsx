import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import ProviderDetail from '@/components/ProviderDetail';
import type { Provider } from '@/lib/api';
import { providerData } from '@/lib/jsonld';
import { fetchPublic } from '@/lib/server';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ id: string }> };
const load = (id: string) => fetchPublic<Provider>(`/providers/${encodeURIComponent(id)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await load(id);
  if (!p || p.type !== 'TRAINER') return { title: 'مربی حیوانات' };
  const about = p.description || [`مربی حیوانات`, p.address, p.services.slice(0, 4).map((s) => s.name).join('، ')].filter(Boolean).join(' · ');
  return pageMeta(`${p.name} | مربی حیوانات`, about, `/trainer/${p.id}`, p.imageUrl);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const p = await load(id);
  if (p === null || (p && p.type !== 'TRAINER')) notFound();
  return (
    <>
      {p && <JsonLd data={providerData(p, 'LocalBusiness', `/trainer/${p.id}`)} />}
      <ProviderDetail id={id} type="TRAINER" initial={p ?? undefined} />
    </>
  );
}
