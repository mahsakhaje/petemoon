'use client';

import { FormEvent, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import { card, field, Loading, LoginButton } from './ui';

type Target = 'PROVIDER' | 'DOCTOR' | 'PARK';

interface List {
  data: { id: string; rating: number; comment: string | null; author: string; createdAt: string }[];
}
interface Mine {
  review: { id: string; rating: number; comment: string | null; isHidden: boolean } | null;
}

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function Reviews({ targetType, targetId, onChange }: { targetType: Target; targetId: string; onChange: () => void }) {
  const query = `targetType=${targetType}&targetId=${targetId}`;
  const token = useToken();
  const pathname = usePathname();
  const list = useApi<List>(`/reviews?${query}`);
  const mine = useApi<Mine>(token ? `/reviews/mine?${query}` : null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const own = token ? mine.data?.review : null;

  useEffect(() => {
    setRating(own?.rating ?? 0);
    setComment(own?.comment ?? '');
  }, [own?.id, own?.rating, own?.comment]);

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(done);
      list.reload();
      mine.reload();
      onChange(); // the page header shows the average too
    } catch {
      setMessage('انجام نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    run(() => api('/reviews', { method: 'PUT', body: { targetType, targetId, rating, comment } }), 'نظر شما ثبت شد.');
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">نظرات کاربران</h2>
      {!list.data ? (
        <Loading error={list.error} />
      ) : (
        <ul className="space-y-3">
          {list.data.data.length === 0 && <li className="text-sm text-ink-soft">هنوز نظری ثبت نشده است.</li>}
          {list.data.data.map((r) => (
            <li key={r.id} className={`${card} p-4`}>
              <div className="flex justify-between">
                <b>{r.author}</b>
                <span className="text-amber-500" aria-label={`${r.rating} از ۵`}>{stars(r.rating)}</span>
              </div>
              {r.comment && <p className="text-sm text-ink-soft mt-2 whitespace-pre-line break-words">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}

      {token ? (
        <form onSubmit={submit} className={`${card} p-4 space-y-3`}>
          <div role="radiogroup" aria-label="امتیاز شما" className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} ستاره`}
                onClick={() => setRating(n)} className={`text-3xl ${n <= rating ? 'text-amber-500' : 'text-gray-300'}`}>
                ★
              </button>
            ))}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} rows={2}
            aria-label="متن نظر" placeholder="تجربه‌ی خود را بنویسید (اختیاری)" className={`${field} text-sm`} />
          <div className="flex gap-4 items-center">
            <button disabled={busy || rating === 0} className="bg-brand-500 text-white rounded-xl px-5 py-2 text-sm font-bold disabled:opacity-50">
              {own ? 'ویرایش نظر' : 'ثبت نظر'}
            </button>
            {own && !own.isHidden && (
              <button type="button" disabled={busy} className="text-sm text-coral-700"
                onClick={() => run(() => api(`/reviews/${own.id}`, { method: 'DELETE' }), 'نظر شما حذف شد.')}>
                حذف
              </button>
            )}
          </div>
          {own?.isHidden && <p className="text-sm text-ink-soft">این نظر توسط مدیر پنهان شده است.</p>}
          <p role="status" className="text-sm text-ink-soft">{message}</p>
        </form>
      ) : (
        <LoginButton next={pathname}>برای ثبت نظر وارد شوید</LoginButton>
      )}
    </section>
  );
}
