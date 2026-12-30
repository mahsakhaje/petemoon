'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { typeLabels } from '@/lib/provider';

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

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!sent) {
        await api.post('/auth/send-otp', { phone });
        setSent(true);
      } else {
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
        setError(sent ? 'کد نادرست یا منقضی است.' : 'ارسال کد انجام نشد. شماره را بررسی کنید.');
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
      <form onSubmit={submit} className="space-y-3">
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
        <input className={input} inputMode="numeric" dir="ltr" placeholder="09xxxxxxxxx" aria-label="شماره موبایل"
          value={phone} disabled={sent} onChange={(e) => setPhone(e.target.value)} />
        {sent && (
          <input className={input} inputMode="numeric" dir="ltr" placeholder="کد ۶ رقمی" aria-label="کد تأیید"
            value={code} onChange={(e) => setCode(e.target.value)} />
        )}
        <button disabled={busy} className="w-full rounded-lg bg-accent-600 py-2 text-white disabled:opacity-50">
          {sent ? 'ورود' : 'دریافت کد'}
        </button>
        <p role="alert" className="text-sm text-danger">{error}</p>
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
