import DoctorChat from '@/components/DoctorChat';

export default async function Page({ params }: { params: Promise<{ doctorId: string }> }) {
  const { doctorId } = await params;
  return <DoctorChat id={doctorId} />;
}
