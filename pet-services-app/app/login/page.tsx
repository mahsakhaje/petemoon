'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, ApiError, setToken } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!sent) {
        await api('/auth/send-otp', { method: 'POST', body: { phone } });
        setSent(true);
      } else {
        const { token } = await api<{ token: string }>('/auth/verify-otp', { method: 'POST', body: { phone, code } });
        setToken(token);
        const next = new URLSearchParams(window.location.search).get('next');
        // Only paths inside this app.
        router.replace(next && /^\/[a-z]/.test(next) ? next : '/profile');
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 429) {
        setError('درخواست‌ها زیاد شده است. کمی بعد دوباره تلاش کنید.');
        return;
      }
      setError(sent ? 'کد نادرست یا منقضی است.' : 'ارسال کد انجام نشد. شماره را بررسی کنید.');
    } finally {
      setBusy(false);
    }
  }

  const field = 'w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 outline-brand-500';

  return (
    <form onSubmit={submit} className="px-6 py-16 space-y-3">
      <h1 className="text-2xl font-bold">ورود / ثبت‌نام</h1>
      <input className={field} dir="ltr" inputMode="numeric" placeholder="09xxxxxxxxx" aria-label="شماره موبایل"
        value={phone} disabled={sent} onChange={(e) => setPhone(e.target.value)} />
      {sent && (
        <input className={field} dir="ltr" inputMode="numeric" placeholder="کد ۶ رقمی" aria-label="کد تأیید"
          value={code} onChange={(e) => setCode(e.target.value)} />
      )}
      <button disabled={busy} className="w-full bg-brand-500 text-white rounded-2xl py-4 font-bold disabled:opacity-50">
        {sent ? 'ورود' : 'دریافت کد'}
      </button>
      <p role="alert" className="text-sm text-coral-700">{error}</p>
      <p className="text-xs text-ink-faint">
        با ورود، <Link href="/terms" className="text-brand-600">قوانین استفاده</Link> و <Link href="/privacy" className="text-brand-600">حریم خصوصی</Link> را می‌پذیرید.
      </p>
    </form>
  );
}
