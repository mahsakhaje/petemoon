'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import Rating from './Rating';
import Status from './Status';

type Target = 'PROVIDER' | 'DOCTOR' | 'PARK';

interface List {
  average: number | null;
  count: number;
  data: { id: string; rating: number; comment: string | null; author: string; createdAt: string }[];
}

interface Mine {
  review: { id: string; rating: number; comment: string | null; isHidden: boolean } | null;
}

interface Props {
  targetType: Target;
  targetId: string;
  onChange: () => void;
}

export default function Reviews({ targetType, targetId, onChange }: Props) {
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
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">نظرها</h2>
        {list.data && <Rating value={list.data.average} count={list.data.count} />}
      </div>

      {token ? (
        <form onSubmit={submit} className="bg-white rounded-xl shadow-sm p-4 space-y-3">
          <div role="radiogroup" aria-label="امتیاز شما" className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} ستاره`}
                onClick={() => setRating(n)} className={`text-3xl ${n <= rating ? 'text-orange-500' : 'text-gray-300'}`}>
                ★
              </button>
            ))}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} rows={2}
            aria-label="متن نظر" placeholder="تجربه‌ی خود را بنویسید (اختیاری)"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
          <div className="flex gap-3 items-center">
            <button disabled={busy || rating === 0} className="bg-orange-500 text-white rounded-xl px-5 py-2 text-sm font-medium disabled:opacity-50">
              {own ? 'ویرایش نظر' : 'ثبت نظر'}
            </button>
            {own && !own.isHidden && (
              <button type="button" disabled={busy} className="text-sm text-red-600"
                onClick={() => run(() => api(`/reviews/${own.id}`, { method: 'DELETE' }), 'نظر شما حذف شد.')}>
                حذف
              </button>
            )}
          </div>
          {own?.isHidden && <p className="text-sm text-gray-500">این نظر توسط مدیر پنهان شده است.</p>}
          <p role="status" className="text-sm text-gray-600">{message}</p>
        </form>
      ) : (
        <Link href={`/login?next=${pathname}`} className="block text-center border border-orange-500 text-orange-600 rounded-xl py-2 text-sm font-medium">
          برای ثبت نظر وارد شوید
        </Link>
      )}

      {!list.data ? (
        <Status error={list.error} />
      ) : (
        <ul className="space-y-2">
          {list.data.data.map((r) => (
            <li key={r.id} className="bg-white rounded-xl shadow-sm p-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium text-gray-800">{r.author}</span>
                <span className="text-orange-500" aria-label={`${r.rating} از ۵`}>{'★'.repeat(r.rating)}</span>
              </div>
              {r.comment && <p className="text-gray-600 mt-1 whitespace-pre-line break-words">{r.comment}</p>}
              <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString('fa-IR')}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
