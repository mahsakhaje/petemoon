'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { BadgeCheck, Plus } from 'lucide-react';
import { api, ApiError, QuestionSummary, speciesLabels } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import SafetyNote from '@/components/SafetyNote';
import { card, Empty, fa, field, Loading, LoginButton, PageHeader, primary, Sheet } from '@/components/ui';

export default function QuestionsPage() {
  const token = useToken();
  const [mine, setMine] = useState(false);
  const [species, setSpecies] = useState('');
  const [asking, setAsking] = useState(false);
  const { data, error } = useApi<{ data: QuestionSummary[] }>(
    mine ? (token ? '/questions/mine' : null) : `/questions${species ? `?species=${species}` : ''}`
  );

  useEffect(() => {
    setMine(new URLSearchParams(window.location.search).has('mine'));
  }, []);

  const chip = (on: boolean) => `shrink-0 rounded-full px-4 py-1.5 text-sm font-bold ${on ? 'bg-brand-500 text-white' : 'bg-white text-ink-soft shadow-card'}`;

  return (
    <div>
      <PageHeader title="پرسش‌ها" subtitle="بپرسید، تجربه‌تان را بگویید" />
      <div className="px-6 py-5 space-y-4">
        <SafetyNote />
        <button type="button" onClick={() => setAsking(true)} className={`${primary} flex items-center justify-center gap-2`}>
          <Plus size={20} /> پرسیدن سؤال
        </button>
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          <button type="button" aria-pressed={!mine && !species} onClick={() => { setMine(false); setSpecies(''); }} className={chip(!mine && !species)}>همه</button>
          {Object.entries(speciesLabels).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={!mine && species === key} onClick={() => { setMine(false); setSpecies(key); }} className={chip(!mine && species === key)}>{label}</button>
          ))}
          {token && <button type="button" aria-pressed={mine} onClick={() => setMine(true)} className={chip(mine)}>پرسش‌های من</button>}
        </div>
        {mine && token === null ? <LoginButton next="/questions" /> : !data ? <Loading error={error} /> : data.data.length === 0 && <Empty>هنوز سؤالی نیست.</Empty>}
        {data?.data.map((q) => (
          <Link key={q.id} href={`/questions/${q.id}`} className={`${card} p-4 block space-y-1`}>
            <b className="block">{q.title}</b>
            <span className="block text-sm text-ink-soft line-clamp-2">{q.body}</span>
            <span className="flex items-center gap-2 text-xs text-ink-faint">
              {speciesLabels[q.species]} · {q.author} · {q.answerCount ? `${fa(q.answerCount)} پاسخ` : 'بدون پاسخ'}
              {q.hasExpert && <span className="flex items-center gap-1 text-brand-700 font-bold"><BadgeCheck size={14} /> پاسخ متخصص</span>}
            </span>
          </Link>
        ))}
      </div>
      {asking && (
        <Sheet title="پرسیدن سؤال" onClose={() => setAsking(false)}>
          {token ? <AskForm /> : <LoginButton next="/questions" />}
        </Sheet>
      )}
    </div>
  );
}

function AskForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [species, setSpecies] = useState('DOG');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const question = await api<{ id: string }>('/questions', { method: 'POST', body: { title, body, species } });
      router.push(`/questions/${question.id}`);
    } catch (error) {
      setMessage((error as ApiError).status === 429 ? 'امروز سؤال‌های زیادی پرسیده‌اید؛ فردا دوباره امتحان کنید.' : 'ثبت نشد.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input required minLength={8} maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="عنوان سؤال" placeholder="عنوان سؤال" className={field} />
      <textarea required minLength={10} maxLength={2000} rows={4} value={body} onChange={(e) => setBody(e.target.value)} aria-label="شرح" placeholder="سن، نژاد و آنچه دیده‌اید" className={field} />
      <select aria-label="گونه" value={species} onChange={(e) => setSpecies(e.target.value)} className={field}>
        {Object.entries(speciesLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <p className="text-xs text-ink-faint">سؤال شما با نامتان برای همه دیده می‌شود. شماره‌ی موبایل یا آدرس ننویسید.</p>
      <button disabled={busy} className={primary}>ثبت سؤال</button>
      {message && <p role="alert" className="text-sm text-coral-700">{message}</p>}
    </form>
  );
}
