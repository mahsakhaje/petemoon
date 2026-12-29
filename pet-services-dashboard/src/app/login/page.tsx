'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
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
        await api.post('/auth/send-otp', { phone });
        setSent(true);
      } else {
        const { data } = await api.post('/auth/verify-otp', { phone, code });
        if (!data.user?.isAdmin) {
          setError('این شماره دسترسی ادمین ندارد.');
          return;
        }
        setAuth(data.token, data.user);
        router.replace('/analytics');
      }
    } catch {
      setError(sent ? 'کد نادرست یا منقضی است.' : 'ارسال کد انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  const input = 'w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2';

  return (
    <main className="mx-auto mt-24 max-w-xs px-4">
      <h1 className="mb-4 text-xl font-bold">ورود ادمین</h1>
      <form onSubmit={submit} className="space-y-3">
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
    </main>
  );
}
