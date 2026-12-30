import type { Metadata } from 'next';
import Home from '@/components/Home';
import type { Park, Provider } from '@/lib/api';
import { fetchPublic } from '@/lib/server';

export const metadata: Metadata = { alternates: { canonical: '/' } };
export const revalidate = 60;

export default async function Page() {
  const [providers, parks] = await Promise.all([
    fetchPublic<{ data: Provider[] }>('/providers?limit=100'),
    fetchPublic<{ data: Park[] }>('/parks'),
  ]);
  return <Home initialProviders={providers ?? undefined} initialParks={parks ?? undefined} />;
}
