'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, ApiError, setToken } from '@/lib/api';
import { clock, digitsOnly, useCountdown, useWebOtp } from '@/lib/otp';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [wait, startWait] = useCountdown();
  const form = useRef<HTMLFormElement>(null);
  const tried = useRef('');

  useWebOtp(sent, setCode);

  // The sixth digit signs in; a code that failed is not sent again by itself.
  useEffect(() => {
    if (!sent || busy || code.length !== 6 || tried.current === code) return;
    tried.current = code;
    form.current?.requestSubmit();
  }, [sent, busy, code]);

  async function sendCode() {
    setError('');
    try {
      const { retryAfter } = await api<{ retryAfter?: number }>('/auth/send-otp', { method: 'POST', body: { phone } });
      startWait(retryAfter ?? 0);
      setCode('');
      tried.current = '';
      setSent(true);
    } catch (e) {
      if (e instanceof ApiError && e.status === 429) {
        // A code was sent a moment ago: it can still be typed in.
        if (e.retryAfter) {
          startWait(e.retryAfter);
          setSent(true);
          setError('کد قبلاً فرستاده شده است.');
        } else setError('درخواست‌ها زیاد شده است. یک ساعت دیگر دوباره تلاش کنید.');
      } else setError('ارسال کد انجام نشد. شماره را بررسی کنید.');
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    if (!sent) {
      await sendCode();
      setBusy(false);
      return;
    }
    try {
      const { token } = await api<{ token: string }>('/auth/verify-otp', { method: 'POST', body: { phone, code } });
      setToken(token);
      const next = new URLSearchParams(window.location.search).get('next');
      // Only paths inside this app.
      router.replace(next && /^\/[a-z]/.test(next) ? next : '/profile');
    } catch (e) {
      setError(e instanceof ApiError && e.status === 429 ? 'درخواست‌ها زیاد شده است. کمی بعد دوباره تلاش کنید.' : 'کد نادرست یا منقضی است.');
    } finally {
      setBusy(false);
    }
  }

  const field = 'w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 outline-brand-500';

  return (
    <form ref={form} onSubmit={submit} className="px-6 py-16 space-y-3">
      <h1 className="text-2xl font-bold">ورود / ثبت‌نام</h1>
      <input className={field} dir="ltr" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="09xxxxxxxxx" aria-label="شماره موبایل"
        value={phone} disabled={sent} onChange={(e) => setPhone(digitsOnly(e.target.value).slice(0, 11))} />
      {sent && (
        <input className={field} dir="ltr" inputMode="numeric" autoComplete="one-time-code" autoFocus placeholder="کد ۶ رقمی" aria-label="کد تأیید"
          value={code} onChange={(e) => setCode(digitsOnly(e.target.value).slice(0, 6))} />
      )}
      <button disabled={busy} className="w-full bg-brand-500 text-white rounded-2xl py-4 font-bold disabled:opacity-50">
        {sent ? 'ورود' : 'دریافت کد'}
      </button>
      <p role="alert" className="text-sm text-coral-700">{error}</p>
      {sent && (
        <div className="flex justify-between text-sm">
          <button type="button" disabled={busy || wait > 0} onClick={sendCode} className="text-brand-600 disabled:text-ink-faint">
            {wait > 0 ? `ارسال مجدد تا ${clock(wait)}` : 'ارسال مجدد کد'}
          </button>
          <button type="button" onClick={() => { setSent(false); setCode(''); setError(''); }} className="text-brand-600">
            ویرایش شماره
          </button>
        </div>
      )}
      <p className="text-xs text-ink-faint">
        با ورود، <Link href="/terms" className="text-brand-600">قوانین استفاده</Link> و <Link href="/privacy" className="text-brand-600">حریم خصوصی</Link> را می‌پذیرید.
      </p>
    </form>
  );
}
