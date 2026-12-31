import type { MetadataRoute } from 'next';
import { Article, Park, Provider, routes } from '@/lib/api';
import { fetchPublic } from '@/lib/server';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** The API returns at most 100 providers per page. */
async function allProviders(): Promise<Provider[]> {
  const all: Provider[] = [];
  for (let page = 1; page <= 100; page++) {
    const result = await fetchPublic<{ data: Provider[]; total: number }>(`/providers?limit=100&page=${page}`);
    if (!result) break;
    all.push(...result.data);
    if (all.length >= result.total || result.data.length === 0) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [providers, parks, articles] = await Promise.all([
    allProviders(),
    fetchPublic<{ data: Park[] }>('/parks'),
    fetchPublic<{ data: Article[] }>('/articles'),
  ]);
  const paths = [
    '/', '/explore', '/search', '/emergency', '/privacy', '/terms',
    ...providers.filter((p) => p.type !== 'SHOP').map((p) => `/${routes[p.type]}/${p.id}`),
    ...(parks?.data ?? []).map((p) => `/park/${p.id}`),
    ...(articles?.data ?? []).map((a) => `/education/${a.id}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
