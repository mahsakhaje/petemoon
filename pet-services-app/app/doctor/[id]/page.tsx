import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import DoctorDetail from '@/components/DoctorDetail';
import type { Doctor } from '@/lib/api';
import { fetchPublic } from '@/lib/server';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ id: string }> };
const load = (id: string) => fetchPublic<Doctor>(`/doctors/${encodeURIComponent(id)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await load(id);
  return d ? pageMeta(`${d.name} | دامپزشک`, [d.specialty, d.provider?.name].filter(Boolean).join(' · '), `/doctor/${d.id}`) : { title: 'دامپزشک' };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const d = await load(id);
  if (d === null) notFound();
  return <DoctorDetail id={id} initial={d ?? undefined} />;
}
