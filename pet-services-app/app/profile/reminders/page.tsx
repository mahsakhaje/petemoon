'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { api, Overview } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { daysLeft } from '@/lib/format';
import DateField from '@/components/DateField';
import Gate from '@/components/Gate';
import { card, Empty, field, Loading, primary } from '@/components/ui';

export default function Page() {
  return (
    <Gate title="یادآورها" path="/profile/reminders">
      <Reminders />
    </Gate>
  );
}

function Reminders() {
  const { data, error, reload } = useApi<Overview>('/users/me/overview');
  const [form, setForm] = useState({ petId: '', title: '', date: '' });
  const [failed, setFailed] = useState(false);

  if (!data) return <Loading error={error} />;
  if (data.pets.length === 0) return <Empty>اول در <Link href="/profile" className="text-brand-600 font-bold">پروفایل</Link> یک حیوان اضافه کنید.</Empty>;

  async function run(action: () => Promise<unknown>) {
    setFailed(false);
    try {
      await action();
      reload();
    } catch {
      setFailed(true);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.date) {
      setFailed(true);
      return;
    }
    run(async () => {
      await api('/users/me/reminders', { method: 'POST', body: { petId: form.petId, title: form.title, dueAt: new Date(`${form.date}T10:00:00+03:30`).toISOString() } });
      setForm({ petId: '', title: '', date: '' });
    });
  }

  return (
    <>
      {data.reminders.length === 0 && <Empty>یادآوری ندارید.</Empty>}
      {data.reminders.map((r) => (
        <div key={r.id} className={`${card} p-4 flex justify-between items-center gap-3`}>
          <span>
            <b className="block">{r.title}</b>
            <span className="text-sm text-ink-soft">{r.pet.name} · {new Date(r.dueAt).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' })} · {daysLeft(r.dueAt)}</span>
          </span>
          <button type="button" onClick={() => run(() => api(`/users/me/reminders/${r.id}/done`, { method: 'PATCH' }))} className="text-brand-600 text-sm font-bold shrink-0">انجام شد</button>
        </div>
      ))}
      <form onSubmit={submit} className={`${card} p-4 space-y-3`}>
        <h2 className="font-bold">یادآور جدید</h2>
        <select required aria-label="حیوان" value={form.petId} onChange={(e) => setForm({ ...form, petId: e.target.value })} className={field}>
          <option value="">کدام حیوان؟</option>
          {data.pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input required aria-label="عنوان" placeholder="مثلاً واکسن هاری" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
        <DateField label="تاریخ" value={form.date} days={750} onChange={(date) => setForm({ ...form, date })} />
        <p className="text-xs text-ink-faint">یک روز قبل، پیامک یادآوری می‌فرستیم.</p>
        <button className={primary}>ثبت یادآور</button>
        {failed && <p role="alert" className="text-sm text-coral-700">انجام نشد.</p>}
      </form>
    </>
  );
}
