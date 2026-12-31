'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Overview, VisitRecord } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import Gate from '@/components/Gate';
import { card, Empty, fa, field, Loading, primary } from '@/components/ui';

const kinds = { VACCINE: 'واکسن', DEWORM: 'ضدانگل', VISIT: 'ویزیت' };
const day = (value: string) => new Date(value).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' });

export default function Page() {
  return (
    <Gate title="وزن و سلامت" path="/profile/health">
      <Weights />
    </Gate>
  );
}

function Weights() {
  const me = useApi<Overview>('/users/me/overview');
  const weights = useApi<{ data: { id: string; petId: string; kg: number; recordedAt: string }[] }>('/users/me/weights');
  const visits = useApi<{ data: VisitRecord[] }>('/users/me/records');
  const [petId, setPetId] = useState('');
  const [kg, setKg] = useState('');
  const [failed, setFailed] = useState(false);
  const pets = me.data?.pets;

  useEffect(() => {
    if (pets?.length) setPetId(new URLSearchParams(window.location.search).get('pet') ?? pets[0].id);
  }, [pets]);

  if (!pets || !weights.data) return <Loading error={me.error ?? weights.error} />;
  if (pets.length === 0) return <Empty>اول در <Link href="/profile" className="text-brand-600 font-bold">پروفایل</Link> یک حیوان اضافه کنید.</Empty>;

  const records = weights.data.data.filter((w) => w.petId === petId);
  const max = Math.max(1, ...records.map((r) => r.kg));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFailed(false);
    try {
      await api('/users/me/weights', { method: 'POST', body: { petId, kg: Number(kg) } });
      setKg('');
      weights.reload();
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <select aria-label="حیوان" value={petId} onChange={(e) => setPetId(e.target.value)} className={`${field} !bg-white`}>
        {pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <div className={`${card} p-4 space-y-3`}>
        {records.length === 0 && <Empty>هنوز وزنی ثبت نشده است.</Empty>}
        {records.map((r) => (
          <div key={r.id} className="text-sm">
            <div className="flex justify-between">
              <span className="text-ink-soft">{new Date(r.recordedAt).toLocaleDateString('fa-IR')}</span>
              <b>{fa(r.kg)} کیلوگرم</b>
            </div>
            <div className="h-2 rounded-full bg-canvas mt-1"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(r.kg / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-3">
        <input required type="number" step="0.1" min="0.1" max="200" aria-label="وزن (کیلوگرم)" placeholder="وزن امروز (کیلوگرم)" value={kg} onChange={(e) => setKg(e.target.value)} className={`${field} !bg-white flex-1 min-w-0`} />
        <button className={`${primary} !w-24`}>ثبت</button>
      </form>
      {failed && <p role="alert" className="text-sm text-coral-700">ثبت نشد.</p>}
      <section className="space-y-3">
        <h2 className="font-bold text-lg">پرونده‌ی واکسن و ویزیت</h2>
        {visits.data?.data.filter((v) => v.petId === petId).map((v) => (
          <div key={v.id} className={`${card} p-4 text-sm space-y-1`}>
            <div className="flex justify-between gap-2">
              <b>{kinds[v.kind]}: {v.title}</b>
              <span className="text-ink-soft shrink-0">{day(v.createdAt)}</span>
            </div>
            <p className="text-ink-soft">{v.provider.name}</p>
            {v.note && <p>{v.note}</p>}
            {v.nextDueAt && <p className="text-brand-600">نوبت بعدی: {day(v.nextDueAt)}</p>}
          </div>
        ))}
        {visits.data && !visits.data.data.some((v) => v.petId === petId) && (
          <Empty>هنوز موردی ثبت نشده است. هنگام رزرو کلینیک، حیوان را انتخاب کنید تا کلینیک بتواند ثبت کند.</Empty>
        )}
      </section>
    </>
  );
}
