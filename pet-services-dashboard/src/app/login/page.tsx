'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { typeLabels } from '@/lib/provider';
import { clock, digitsOnly, useCountdown, useWebOtp } from '@/lib/otp';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'provider' | 'register' | 'admin'>('provider');
  const [name, setName] = useState('');
  const [providerType, setProviderType] = useState('');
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
      const { data } = await api.post('/auth/send-otp', { phone });
      startWait(data.retryAfter ?? 0);
      setCode('');
      tried.current = '';
      setSent(true);
    } catch (e: any) {
      const retryAfter = e?.response?.data?.retryAfter;
      if (e?.response?.status === 429) {
        // A code was sent a moment ago: it can still be typed in.
        if (retryAfter) {
          startWait(retryAfter);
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
      const { data } = await api.post('/auth/verify-otp', {
        phone,
        code,
        ...(mode === 'admin' ? {} : { role: 'provider' }),
        ...(mode === 'register' ? { providerType, name } : {}),
      });
      if (mode === 'admin') {
        if (!data.user?.isAdmin) {
          setError('این شماره دسترسی ادمین ندارد.');
          return;
        }
        setAuth(data.token, { ...data.user, role: 'admin' });
        router.replace('/dashboard');
      } else {
        setAuth(data.token, { ...data.provider, phone, role: 'provider' });
        router.replace('/provider');
      }
    } catch (e: any) {
      if (e?.response?.status === 404) {
        // The code was used up, so registering needs a new one.
        setMode('register');
        setSent(false);
        setCode('');
        setError('این شماره هنوز ثبت‌نام نکرده است. نام و نوع مرکز را وارد کنید و کد تازه بگیرید.');
      } else if (e?.response?.status === 429) {
        setError('درخواست‌ها زیاد شده است. کمی بعد دوباره تلاش کنید.');
      } else {
        setError('کد نادرست یا منقضی است.');
      }
    } finally {
      setBusy(false);
    }
  }

  const input = 'w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2';

  return (
    <main className="mx-auto mt-24 max-w-xs px-4">
      <h1 className="mb-4 text-xl font-bold">
        {mode === 'admin' ? 'ورود ادمین' : mode === 'register' ? 'ثبت‌نام مرکز' : 'ورود ارائه‌دهنده'}
      </h1>
      <form ref={form} onSubmit={submit} className="space-y-3">
        {mode === 'register' && (
          <>
            <input className={input} required minLength={2} placeholder="نام مرکز یا مربی" aria-label="نام مرکز"
              value={name} onChange={(e) => setName(e.target.value)} />
            <select className={input} required aria-label="نوع مرکز" value={providerType} onChange={(e) => setProviderType(e.target.value)}>
              <option value="">نوع مرکز</option>
              {Object.entries(typeLabels).filter(([value]) => value !== 'SHOP' /* پت‌شاپ در نسخه‌ی اول غیرفعال است */).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </>
        )}
        <input className={input} type="tel" inputMode="numeric" autoComplete="tel-national" dir="ltr" placeholder="09xxxxxxxxx" aria-label="شماره موبایل"
          value={phone} disabled={sent} onChange={(e) => setPhone(digitsOnly(e.target.value).slice(0, 11))} />
        {sent && (
          <input className={input} inputMode="numeric" autoComplete="one-time-code" autoFocus dir="ltr" placeholder="کد ۶ رقمی" aria-label="کد تأیید"
            value={code} onChange={(e) => setCode(digitsOnly(e.target.value).slice(0, 6))} />
        )}
        <button disabled={busy} className="w-full rounded-lg bg-accent-600 py-2 text-white disabled:opacity-50">
          {sent ? 'ورود' : 'دریافت کد'}
        </button>
        <p role="alert" className="text-sm text-danger">{error}</p>
        {sent && (
          <div className="flex justify-between text-sm">
            <button type="button" disabled={busy || wait > 0} onClick={sendCode} className="text-accent-600 disabled:text-neutral-400">
              {wait > 0 ? `ارسال مجدد تا ${clock(wait)}` : 'ارسال مجدد کد'}
            </button>
            <button type="button" onClick={() => { setSent(false); setCode(''); setError(''); }} className="text-accent-600">
              ویرایش شماره
            </button>
          </div>
        )}
      </form>
      <div className="mt-4 flex flex-col items-start gap-2 text-sm text-accent-600">
        {([['provider', 'ورود ارائه‌دهنده'], ['register', 'ثبت‌نام مرکز تازه'], ['admin', 'ورود ادمین']] as const)
          .filter(([value]) => value !== mode)
          .map(([value, label]) => (
            <button key={value} type="button" onClick={() => { setMode(value); setSent(false); setCode(''); setError(''); }}>
              {label}
            </button>
          ))}
      </div>
    </main>
  );
}
