'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { api, Overview, VisitRecord } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { tehranToday } from '@/lib/jalali';
import DateField from '@/components/DateField';
import Gate from '@/components/Gate';
import PastDate from '@/components/PastDate';
import { card, Empty, fa, field, Loading, primary, Sheet } from '@/components/ui';

interface Entry {
  id: string;
  petId: string;
  kind: keyof typeof kinds;
  title: string;
  date: string;
  note: string | null;
  nextDueAt: string | null;
}

const kinds = { VACCINE: 'واکسن', DEWORM: 'ضدانگل', CHECKUP: 'معاینه و آزمایش', SURGERY: 'جراحی و عقیم‌سازی', MEDICATION: 'دارو', ALLERGY: 'حساسیت', OTHER: 'سایر' };
const clinicKinds = { VACCINE: 'واکسن', DEWORM: 'ضدانگل', VISIT: 'ویزیت' };
const sexes = { MALE: 'نر', FEMALE: 'ماده' };
const day = (value: string) => new Date(value).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' });
const iso = (date: string) => new Date(`${date}T12:00:00+03:30`).toISOString();

export default function Page() {
  return (
    <Gate title="پرونده‌ی سلامت" path="/profile/health">
      <Health />
    </Gate>
  );
}

function Health() {
  const me = useApi<Overview>('/users/me/overview');
  const weights = useApi<{ data: { id: string; petId: string; kg: number; recordedAt: string }[] }>('/users/me/weights');
  const visits = useApi<{ data: VisitRecord[] }>('/users/me/records');
  const entries = useApi<{ data: Entry[] }>('/users/me/health');
  const [petId, setPetId] = useState('');
  const [sheet, setSheet] = useState<'profile' | 'weight' | 'entry' | null>(null);
  const [failed, setFailed] = useState(false);
  const pets = me.data?.pets;

  useEffect(() => {
    if (pets?.length) setPetId((current) => current || (new URLSearchParams(window.location.search).get('pet') ?? pets[0].id));
  }, [pets]);

  if (!pets || !weights.data) return <Loading error={me.error ?? weights.error} />;
  if (pets.length === 0) return <Empty>اول در <Link href="/profile" className="text-brand-600 font-bold">پروفایل</Link> یک حیوان اضافه کنید.</Empty>;

  const pet = pets.find((p) => p.id === petId) ?? pets[0];
  const trend = weights.data.data.filter((w) => w.petId === pet.id).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
  const max = Math.max(1, ...trend.map((r) => r.kg));
  const change = trend.length > 1 ? trend[trend.length - 1].kg - trend[trend.length - 2].kg : 0;

  // What the owner wrote and what a clinic wrote, newest first.
  const history = [
    ...(entries.data?.data ?? []).filter((e) => e.petId === pet.id).map((e) => ({ ...e, label: kinds[e.kind], by: 'ثبت شما', mine: true })),
    ...(visits.data?.data ?? []).filter((v) => v.petId === pet.id).map((v) => ({ ...v, date: v.createdAt, label: clinicKinds[v.kind], by: v.provider.name, mine: false })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const open = (kind: 'profile' | 'weight' | 'entry') => {
    setFailed(false);
    setSheet(kind);
  };

  async function send(path: string, method: string, body?: unknown) {
    setFailed(false);
    try {
      await api(path, { method, body });
      setSheet(null);
      me.reload();
      weights.reload();
      entries.reload();
    } catch {
      setFailed(true);
    }
  }

  const add = 'text-sm font-bold text-brand-600';

  return (
    <>
      <select aria-label="حیوان" value={pet.id} onChange={(e) => setPetId(e.target.value)} className={`${field} !bg-white`}>
        {pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      <section className={`${card} p-4 text-sm space-y-2`}>
        <div className="flex justify-between">
          <h2 className="font-bold text-base">مشخصات</h2>
          <button type="button" onClick={() => open('profile')} className={add}>ویرایش</button>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {[['نژاد', pet.breed], ['جنسیت', pet.sex && sexes[pet.sex]], ['تاریخ تولد', pet.birthDate && day(pet.birthDate)]].map(([name, value]) => (
            <div key={name} className="bg-canvas rounded-2xl p-2">
              <dt className="text-xs text-ink-faint">{name}</dt>
              <dd className="font-bold">{value || '—'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${card} p-4 space-y-3`}>
        <div className="flex justify-between">
          <h2 className="font-bold">روند وزن</h2>
          <button type="button" onClick={() => open('weight')} className={add}>+ ثبت وزن</button>
        </div>
        {trend.length === 0 && <Empty>هنوز وزنی ثبت نشده است.</Empty>}
        {change !== 0 && <p className="text-sm text-ink-soft">{fa(Math.abs(change))} کیلوگرم {change > 0 ? 'افزایش' : 'کاهش'} نسبت به دفعه‌ی قبل</p>}
        {trend.slice(-8).map((r) => (
          <div key={r.id} className="text-sm">
            <div className="flex justify-between">
              <span className="text-ink-soft">{day(r.recordedAt)}</span>
              <b>{fa(r.kg)} کیلوگرم</b>
            </div>
            <div className="h-2 rounded-full bg-canvas mt-1"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(r.kg / max) * 100}%` }} /></div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-lg">واکسن‌ها و کارهای پزشکی</h2>
          <button type="button" onClick={() => open('entry')} className={add}>+ افزودن</button>
        </div>
        {history.map((h) => (
          <div key={h.id} className={`${card} p-4 text-sm space-y-1`}>
            <div className="flex justify-between gap-2">
              <b>{h.label}: {h.title}</b>
              <span className="text-ink-soft shrink-0">{day(h.date)}</span>
            </div>
            <div className="flex justify-between items-center">
              <p className={h.mine ? 'text-ink-faint' : 'text-brand-700 font-bold'}>{h.by}</p>
              {h.mine && (
                <button type="button" aria-label={`حذف ${h.title}`} className="text-ink-faint"
                  onClick={() => window.confirm('این مورد حذف شود؟') && send(`/users/me/health/${h.id}`, 'DELETE')}>
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            {h.note && <p>{h.note}</p>}
            {h.nextDueAt && <p className="text-brand-600">نوبت بعدی: {day(h.nextDueAt)}</p>}
          </div>
        ))}
        {entries.data && history.length === 0 && <Empty>هنوز موردی ثبت نشده است. واکسن‌ها و درمان‌های قبلی را همین‌جا اضافه کنید.</Empty>}
      </section>
      <p className="text-xs text-ink-faint">این پرونده برای یادآوری شماست و جای تشخیص دامپزشک را نمی‌گیرد.</p>

      {sheet === 'profile' && (
        <Sheet title={`مشخصات ${pet.name}`} onClose={() => setSheet(null)}>
          <ProfileForm pet={pet} save={(body) => send(`/users/me/pets/${pet.id}`, 'PATCH', body)} />
          {failed && <p role="alert" className="text-sm text-coral-700">ذخیره نشد.</p>}
        </Sheet>
      )}
      {sheet === 'weight' && (
        <Sheet title="ثبت وزن" onClose={() => setSheet(null)}>
          <WeightForm save={(kg, date) => send('/users/me/weights', 'POST', { petId: pet.id, kg, recordedAt: iso(date) })} />
          {failed && <p role="alert" className="text-sm text-coral-700">ثبت نشد.</p>}
        </Sheet>
      )}
      {sheet === 'entry' && (
        <Sheet title="افزودن به پرونده" onClose={() => setSheet(null)}>
          <EntryForm save={(body) => send('/users/me/health', 'POST', { petId: pet.id, ...body })} />
          {failed && <p role="alert" className="text-sm text-coral-700">ثبت نشد.</p>}
        </Sheet>
      )}
    </>
  );
}

function ProfileForm({ pet, save }: { pet: Overview['pets'][number]; save: (body: object) => void }) {
  const [breed, setBreed] = useState(pet.breed ?? '');
  const [sex, setSex] = useState(pet.sex ?? '');
  const [birth, setBirth] = useState<string | null>(null);
  const [known, setKnown] = useState(!!pet.birthDate);

  return (
    <form className="space-y-3" onSubmit={(e) => {
      e.preventDefault();
      const born = known ? (birth === null ? pet.birthDate ?? iso(tehranToday()) : birth && iso(birth)) : null;
      if (born !== '') save({ breed: breed.trim() || null, sex: sex || null, birthDate: born });
    }}>
      <input maxLength={60} value={breed} onChange={(e) => setBreed(e.target.value)} aria-label="نژاد" placeholder="نژاد، مثلاً پرشین" className={field} />
      <select aria-label="جنسیت" value={sex} onChange={(e) => setSex(e.target.value as typeof sex)} className={field}>
        <option value="">جنسیت نامشخص</option>
        <option value="MALE">نر</option>
        <option value="FEMALE">ماده</option>
      </select>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={known} onChange={(e) => setKnown(e.target.checked)} /> تاریخ تولد را می‌دانم</label>
      {known && <PastDate label="تولد" initial={pet.birthDate?.slice(0, 10)} onChange={setBirth} />}
      <button className={primary}>ذخیره</button>
    </form>
  );
}

function WeightForm({ save }: { save: (kg: number, date: string) => void }) {
  const [kg, setKg] = useState('');
  const [date, setDate] = useState(tehranToday);
  return (
    <form className="space-y-3" onSubmit={(e: FormEvent) => { e.preventDefault(); if (date) save(Number(kg), date); }}>
      <input required type="number" step="0.01" min="0.01" max="200" aria-label="وزن (کیلوگرم)" placeholder="وزن (کیلوگرم)" value={kg} onChange={(e) => setKg(e.target.value)} className={field} />
      <PastDate label="وزن‌کشی" onChange={setDate} />
      <button disabled={!date} className={primary}>ثبت</button>
    </form>
  );
}

function EntryForm({ save }: { save: (body: object) => void }) {
  const [kind, setKind] = useState('VACCINE');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(tehranToday);
  const [next, setNext] = useState('');
  const [note, setNote] = useState('');
  return (
    <form className="space-y-3" onSubmit={(e: FormEvent) => {
      e.preventDefault();
      if (date) save({ kind, title, date: iso(date), note: note.trim() || null, nextDueAt: next ? iso(next) : null });
    }}>
      <select aria-label="نوع" value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
        {Object.entries(kinds).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <input required minLength={2} maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="عنوان" placeholder="عنوان، مثلاً واکسن هاری" className={field} />
      <PastDate label="انجام" onChange={setDate} />
      <DateField label="نوبت بعدی (اختیاری، یادآور می‌سازد)" value={next} onChange={setNext} days={400} />
      <textarea maxLength={1000} rows={2} value={note} onChange={(e) => setNote(e.target.value)} aria-label="توضیح" placeholder="توضیح (اختیاری)" className={field} />
      <button disabled={!date} className={primary}>ثبت</button>
    </form>
  );
}
