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
  if (!p || p.type !== 'BOARDING') return { title: 'پانسیون حیوانات' };
  const about = p.description || [`پانسیون حیوانات`, p.address, p.services.slice(0, 4).map((s) => s.name).join('، ')].filter(Boolean).join(' · ');
  return pageMeta(`${p.name} | پانسیون حیوانات`, about, `/boarding/${p.id}`, p.imageUrl);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const p = await load(id);
  if (p === null || (p && p.type !== 'BOARDING')) notFound();
  return (
    <>
      {p && <JsonLd data={providerData(p, 'LocalBusiness', `/boarding/${p.id}`)} />}
      <ProviderDetail id={id} type="BOARDING" initial={p ?? undefined} />
    </>
  );
}
