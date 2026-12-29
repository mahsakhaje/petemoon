import ParkDetail from '@/components/ParkDetail';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ParkDetail id={id} />;
}
