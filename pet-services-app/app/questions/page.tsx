'use client';

import Link from 'next/link';
import { Doctor } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import { card, Loading, PageHeader, Photo, RatingLine, SectionTitle } from '@/components/ui';

interface Conversation {
  id: string;
  doctorId: string;
  doctor: { name: string };
  messages: { text: string; fromVet: boolean }[];
}

export default function QuestionsPage() {
  const token = useToken();
  const mine = useApi<{ data: Conversation[] }>(token ? '/users/me/conversations' : null);
  const doctors = useApi<{ data: Doctor[] }>('/doctors');

  return (
    <div>
      <PageHeader title="پرسش‌ها" subtitle="گفتگو با دامپزشک" />
      <div className="px-6 py-5 space-y-6">
        <p className="text-sm text-coral-700 bg-coral-50 rounded-2xl p-4">
          در موارد اورژانسی منتظر پاسخ آنلاین نمانید و با کلینیک تماس بگیرید.
        </p>
        {token && !!mine.data?.data.length && (
          <section className="space-y-3">
            <SectionTitle>پرسش‌های من</SectionTitle>
            {mine.data.data.map((c) => (
              <Link key={c.id} href={`/questions/${c.doctorId}`} className={`${card} p-4 block`}>
                <b className="block">{c.doctor.name}</b>
                <span className="block text-sm text-ink-soft truncate">{c.messages[0]?.fromVet ? 'پاسخ: ' : ''}{c.messages[0]?.text}</span>
              </Link>
            ))}
          </section>
        )}
        <section className="space-y-3">
          <SectionTitle>دامپزشکان</SectionTitle>
          {!doctors.data && <Loading error={doctors.error} />}
          {doctors.data?.data.map((d) => (
            <div key={d.id} className={`${card} p-3 flex items-center gap-3`}>
              <Photo round className="w-12 h-12 shrink-0" />
              <Link href={`/doctor/${d.id}`} className="flex-1 min-w-0">
                <b className="block truncate">{d.name}</b>
                <span className="block text-xs text-ink-soft truncate">{d.provider?.name}</span>
                <RatingLine rating={d.rating} count={d.reviewCount} />
              </Link>
              <Link href={`/questions/${d.id}`} className="bg-brand-50 text-brand-700 rounded-xl px-3 py-2 text-sm font-bold shrink-0">شروع گفتگو</Link>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
