import Chat from '@/components/Chat';

export default async function Page({ params }: { params: Promise<{ doctorId: string }> }) {
  const { doctorId } = await params;
  return <Chat doctorId={doctorId} />;
}
