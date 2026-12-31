'use client';

// ویزیت آنلاین در نسخه‌ی اول غیرفعال است؛ هیچ صفحه‌ای این کامپوننت را نشان نمی‌دهد.

import { FormEvent, useEffect, useRef, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { api, Doctor } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import { track } from '@/lib/analytics';
import { BackButton, Loading, LoginButton, Photo } from './ui';

interface Message {
  id: string;
  text: string;
  fromVet: boolean;
}

export default function Chat({ doctorId }: { doctorId: string }) {
  const token = useToken();
  const doctor = useApi<Doctor>(`/doctors/${encodeURIComponent(doctorId)}`);
  const path = `/users/me/conversations/${encodeURIComponent(doctorId)}`;
  const messages = useApi<{ data: Message[] }>(token ? path : null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const reload = messages.reload;
  const count = messages.data?.data.length ?? 0;

  // Check for the vet's reply while the chat is open.
  useEffect(() => {
    const timer = setInterval(reload, 10_000);
    return () => clearInterval(timer);
  }, [reload]);
  useEffect(() => bottom.current?.scrollIntoView(), [count]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setBusy(true);
    setFailed(false);
    try {
      await api(path, { method: 'POST', body: { text: value } });
      if (count === 0) track('chat_start');
      setText('');
      reload();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  if (!doctor.data) return <Loading error={doctor.error} />;

  const bubble = 'rounded-3xl px-5 py-3 max-w-[80%] w-fit leading-8 whitespace-pre-wrap break-words';

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 bg-white border-b border-gray-100 flex items-center gap-3 px-5 py-4">
        <BackButton className="bg-canvas" fallback="/questions" />
        <Photo round className="w-12 h-12" />
        <div>
          <h1 className="font-bold">{doctor.data.name}</h1>
          <p className="flex items-center gap-1.5 text-xs text-ink-soft">
            <span className="w-2 h-2 rounded-full bg-green-500" /> دامپزشک آنلاین · پاسخ در اولین فرصت
          </p>
        </div>
      </header>

      <div className="flex-1 p-5 space-y-3">
        <p className={`${bubble} bg-white shadow-card`}>سلام! چه مشکلی برای حیوان خانگی‌تان پیش آمده؟ کمی توضیح دهید.</p>
        {messages.data?.data.map((m) => (
          <p key={m.id} className={`${bubble} ${m.fromVet ? 'bg-white shadow-card' : 'bg-brand-500 text-white mr-auto'}`}>{m.text}</p>
        ))}
        {failed && <p role="alert" className="text-sm text-coral-700 text-center">پیام ارسال نشد.</p>}
        <div ref={bottom} />
      </div>

      <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4">
        <p className="text-xs text-coral-700 text-center mb-2">در موارد اورژانسی با کلینیک تماس بگیرید.</p>
        {token ? (
          <form onSubmit={send} className="flex gap-3">
            <input value={text} onChange={(e) => setText(e.target.value)} aria-label="متن پیام" maxLength={2000}
              placeholder="سؤال سلامت حیوان‌تان را بنویسید…" className="flex-1 min-w-0 bg-canvas rounded-2xl px-4 outline-none" />
            <button disabled={busy || !text.trim()} aria-label="ارسال" className="w-14 h-14 rounded-2xl bg-brand-500 text-white flex items-center justify-center disabled:opacity-50">
              <SendHorizontal className="-scale-x-100" />
            </button>
          </form>
        ) : (
          <LoginButton next={`/questions/${doctorId}`}>برای ارسال پیام وارد شوید</LoginButton>
        )}
      </div>
    </div>
  );
}
