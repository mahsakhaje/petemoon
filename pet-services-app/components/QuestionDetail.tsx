'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { api, ApiError, QuestionFull, speciesLabels } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import SafetyNote from './SafetyNote';
import { card, Empty, field, Loading, LoginButton, primary, TopBar } from './ui';

const day = (value: string) => new Date(value).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' });

export default function QuestionDetail({ id }: { id: string }) {
  const token = useToken();
  const { data, error, reload } = useApi<QuestionFull>(`/questions/${encodeURIComponent(id)}`);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [reported, setReported] = useState<string[]>([]);

  if (error instanceof ApiError && error.status === 404) return <p className="px-6 py-16 text-center">این سؤال پیدا نشد.</p>;
  if (!data) return <Loading error={error} />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await api(`/questions/${id}/answers`, { method: 'POST', body: { text } });
      setText('');
      reload();
    } catch {
      setMessage('پاسخ ثبت نشد.');
    }
    setBusy(false);
  }

  const report = (target: string) => (token ? (
    <button type="button" disabled={reported.includes(target)} className="text-xs text-ink-faint"
      onClick={() => api(`/questions/reports/${target}`, { method: 'POST' }).then(() => setReported([...reported, target]), () => setMessage('گزارش ثبت نشد.'))}>
      {reported.includes(target) ? 'گزارش شد' : 'گزارش'}
    </button>
  ) : null);

  return (
    <div>
      <TopBar title="پرسش و پاسخ" />
      <div className="px-5 py-5 space-y-4">
        <article className={`${card} p-4 space-y-2`}>
          <h1 className="font-bold text-lg">{data.title}</h1>
          <p className="text-sm whitespace-pre-line">{data.body}</p>
          <div className="flex justify-between text-xs text-ink-faint">
            <span>{speciesLabels[data.species]} · {data.author} · {day(data.createdAt)}</span>
            {report(data.id)}
          </div>
        </article>
        <SafetyNote />
        {data.answers.length === 0 && <Empty>هنوز کسی پاسخ نداده است.</Empty>}
        {data.answers.map((a) => (
          <div key={a.id} data-expert={a.expert} className={`rounded-3xl p-4 space-y-2 ${a.expert ? 'bg-brand-50 border-2 border-brand-500' : 'bg-white shadow-card'}`}>
            {a.expert ? (
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 text-white text-xs font-bold px-3 py-1"><BadgeCheck size={14} /> نظر متخصص</span>
                <p className="font-bold mt-2">{a.author}</p>
                {a.clinic && <Link href={`/clinic/${a.clinic.id}`} className="text-xs text-brand-700">{a.clinic.name}</Link>}
              </div>
            ) : (
              <p className="text-sm"><b>{a.author}</b> <span className="text-xs text-ink-faint">· تجربه‌ی کاربر</span></p>
            )}
            <p className="text-sm whitespace-pre-line">{a.text}</p>
            <div className="flex justify-between text-xs text-ink-faint">
              <span>{day(a.createdAt)}</span>
              {report(a.id)}
            </div>
          </div>
        ))}
        {message && <p role="alert" className="text-sm text-coral-700">{message}</p>}
        {token ? (
          <form onSubmit={submit} className="space-y-3">
            <textarea required minLength={2} maxLength={2000} rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-label="پاسخ شما" placeholder="تجربه یا اطلاعی دارید؟ بنویسید" className={`${field} !bg-white`} />
            <button disabled={busy} className={primary}>ارسال پاسخ</button>
          </form>
        ) : (
          token === null && <LoginButton next={`/questions/${id}`}>برای پاسخ دادن وارد شوید</LoginButton>
        )}
      </div>
    </div>
  );
}
