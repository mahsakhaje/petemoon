'use client';

import { FormEvent, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ForumAnswer, ForumQuestion, speciesLabels } from '@/components/forum';

type Summary = Omit<ForumQuestion, 'answers'> & { answerCount: number; hasExpert: boolean };
interface Doctor { id: string; name: string; isActive: boolean }

const input = 'w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm';

export default function Page() {
  const [open, setOpen] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ['/questions'],
    queryFn: async () => (await api.get<{ data: Summary[] }>('/questions')).data.data,
    refetchInterval: 30_000,
  });
  const doctors = useQuery({
    queryKey: ['/providers/me/doctors'],
    queryFn: async () => (await api.get<{ data: Doctor[] }>('/providers/me/doctors')).data.data,
  });
  const vets = doctors.data?.filter((d) => d.isActive) ?? [];
  // Questions still waiting for a vet come first.
  const sorted = [...(list.data ?? [])].sort((a, b) => Number(a.hasExpert) - Number(b.hasExpert));

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">پرسش‌های کاربران</h1>
      <p className="text-sm text-neutral-500">
        پاسخ شما با نشان «نظر متخصص»، نام دامپزشک و نام کلینیک برای همه دیده می‌شود؛ فقط خود دامپزشک پاسخ بدهد. اینجا جای معاینه و تشخیص قطعی نیست و در موارد اورژانسی مراجعه‌ی فوری را توصیه کنید.
      </p>
      {doctors.data && vets.length === 0 && <p className="text-sm text-danger">برای پاسخ دادن، اول در بخش «پزشکان» دامپزشک کلینیک را ثبت کنید.</p>}
      {list.isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
      {list.data?.length === 0 && <p className="text-sm text-neutral-500">هنوز پرسشی ثبت نشده است.</p>}
      {sorted.map((q) => (
        <article key={q.id} className="rounded-xl border border-[var(--border)] p-4 space-y-2">
          <button type="button" aria-expanded={open === q.id} onClick={() => setOpen(open === q.id ? null : q.id)} className="block w-full text-right space-y-1">
            <b className="block">{q.title}</b>
            <span className="block text-xs text-neutral-500">
              {speciesLabels[q.species]} · {q.author} · {q.answerCount.toLocaleString('fa-IR')} پاسخ · {q.hasExpert ? 'پاسخ متخصص دارد' : 'منتظر متخصص'}
            </span>
          </button>
          {open === q.id && <Thread id={q.id} vets={vets} />}
        </article>
      ))}
    </div>
  );
}

function Thread({ id, vets }: { id: string; vets: Doctor[] }) {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ['/questions', id],
    queryFn: async () => (await api.get<ForumQuestion & { answers: ForumAnswer[] }>(`/questions/${id}`)).data,
  });
  const [text, setText] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post(`/providers/me/questions/${id}/answers`, { text, doctorId: doctorId || vets[0].id });
      setText('');
      await client.invalidateQueries({ queryKey: ['/questions'] });
    } catch {
      setError('پاسخ ثبت نشد. پاسخ دادن پس از تأیید کلینیک ممکن است.');
    }
    setBusy(false);
  }

  if (!data) return <p className="text-sm">در حال بارگذاری…</p>;
  return (
    <div className="space-y-2 text-sm">
      <p className="whitespace-pre-line">{data.body}</p>
      {data.answers.map((a) => (
        <p key={a.id} className={`rounded-lg p-3 ${a.expert ? 'border border-accent-600' : 'bg-[var(--surface-raised)]'}`}>
          <b>{a.expert ? `متخصص: ${a.author} (${a.clinic?.name})` : a.author}</b>
          <span className="block whitespace-pre-line">{a.text}</span>
        </p>
      ))}
      {vets.length > 0 && (
        <form onSubmit={submit} className="space-y-2">
          <select aria-label="پاسخ‌دهنده" value={doctorId || vets[0].id} onChange={(e) => setDoctorId(e.target.value)} className={input}>
            {vets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <textarea required minLength={2} maxLength={2000} rows={3} aria-label="متن پاسخ" placeholder="پاسخ دامپزشک" value={text} onChange={(e) => setText(e.target.value)} className={input} />
          <button disabled={busy} className="rounded-lg bg-accent-600 px-4 py-2 text-white disabled:opacity-50">ارسال پاسخ</button>
          {error && <p role="alert" className="text-danger">{error}</p>}
        </form>
      )}
    </div>
  );
}
