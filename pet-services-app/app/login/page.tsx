'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setToken } from '@/lib/api';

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
    } catch {
      setError(sent ? 'کد نادرست یا منقضی است.' : 'ارسال کد انجام نشد. شماره را بررسی کنید.');
    } finally {
      setBusy(false);
    }
  }

  const field = 'w-full border border-gray-200 rounded-xl px-4 py-3';

  return (
    <form onSubmit={submit} className="px-6 py-16 space-y-3">
      <h1 className="text-xl font-bold text-gray-800">ورود / ثبت‌نام</h1>
      <input className={field} dir="ltr" inputMode="numeric" placeholder="09xxxxxxxxx" aria-label="شماره موبایل"
        value={phone} disabled={sent} onChange={(e) => setPhone(e.target.value)} />
      {sent && (
        <input className={field} dir="ltr" inputMode="numeric" placeholder="کد ۶ رقمی" aria-label="کد تأیید"
          value={code} onChange={(e) => setCode(e.target.value)} />
      )}
      <button disabled={busy} className="w-full bg-orange-500 text-white rounded-xl py-3 font-medium disabled:opacity-50">
        {sent ? 'ورود' : 'دریافت کد'}
      </button>
      <p role="alert" className="text-sm text-red-600">{error}</p>
    </form>
  );
}
