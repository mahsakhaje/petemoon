'use client';

import { FormEvent, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';

const kinds: Record<string, string> = { VACCINE: 'واکسن', DEWORM: 'ضدانگل', VISIT: 'ویزیت' };
const day = (value: string) => new Date(value).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' });

interface Entry {
  id: string;
  kind: string;
  title: string;
  note: string | null;
  createdAt: string;
}

export function VisitRecords({ bookingId }: { bookingId: string }) {
  const client = useQueryClient();
  const path = `/providers/me/bookings/${bookingId}/records`;
  const { data } = useQuery({ queryKey: [path], queryFn: async () => (await api.get<{ data: Entry[] }>(path)).data });
  const empty = { kind: 'VACCINE', title: '', note: '', nextInDays: '' };
  const [form, setForm] = useState(empty);
  const [state, setState] = useState<'' | 'saving' | 'saved' | 'failed'>('');
  const input = 'w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 dark:border-neutral-700';

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState('saving');
    try {
      await api.post(path, { kind: form.kind, title: form.title, note: form.note, nextInDays: form.nextInDays ? Number(form.nextInDays) : null });
      setForm(empty);
      setState('saved');
      client.invalidateQueries({ queryKey: [path] });
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="space-y-2 rounded-lg bg-neutral-100 p-3 dark:bg-neutral-900">
      {data?.data.map((e) => (
        <p key={e.id}>
          <b>{kinds[e.kind]}: {e.title}</b> · {day(e.createdAt)}
          {e.note && <span className="block text-neutral-500">{e.note}</span>}
        </p>
      ))}
      <form onSubmit={submit} className="space-y-2">
        <select aria-label="نوع" className={input} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
          {Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <input required minLength={2} aria-label="عنوان" placeholder="مثلاً واکسن هاری" className={input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea aria-label="یادداشت" placeholder="یادداشت برای صاحب حیوان (اختیاری)" className={input} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <select aria-label="یادآوری نوبت بعدی" className={input} value={form.nextInDays} onChange={(e) => setForm({ ...form, nextInDays: e.target.value })}>
          <option value="">بدون یادآوری بعدی</option>
          <option value="30">۱ ماه دیگر</option>
          <option value="90">۳ ماه دیگر</option>
          <option value="180">۶ ماه دیگر</option>
          <option value="365">۱ سال دیگر</option>
        </select>
        <Button type="submit" size="sm" disabled={state === 'saving'}>ثبت در پرونده</Button>
        {state === 'saved' && <p role="status" className="text-success">در پرونده ثبت شد.</p>}
        {state === 'failed' && <p role="alert" className="text-danger">ثبت نشد.</p>}
      </form>
    </div>
  );
}
