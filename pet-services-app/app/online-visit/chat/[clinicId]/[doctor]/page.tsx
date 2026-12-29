import Link from 'next/link';
import { notFound } from 'next/navigation';
import Chat from '@/components/Chat';
import { clinics } from '@/data/mockData';

export default async function ChatPage({
  params,
}: {
  params: Promise<{ clinicId: string; doctor: string }>;
}) {
  const { clinicId, doctor } = await params;
  const clinic = clinics.find((c) => c.id === Number(clinicId));
  const name = clinic?.doctors[Number(doctor)];

  if (!clinic || !name) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6">
        <Link href="/online-visit" className="text-sm text-navy-100">بازگشت</Link>
        <h1 className="text-xl font-bold mt-2">{name}</h1>
        <p className="text-sm text-navy-100">{clinic.name}</p>
      </div>
      <Chat storageKey={`chat:${clinic.id}:${doctor}`} />
    </div>
  );
}
