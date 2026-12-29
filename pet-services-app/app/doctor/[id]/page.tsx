import DoctorDetail from '@/components/DoctorDetail';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DoctorDetail id={id} />;
}
