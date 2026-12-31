'use client';

import { useState } from 'react';
import { fromJalali, jalaliParts, tehranToday } from '@/lib/jalali';
import { fa, field } from './ui';

const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

/** A Persian date from the past, chosen as day, month and year. `onChange` gets '' while it is not valid. */
export default function PastDate({ label, onChange, initial }: { label: string; onChange: (date: string) => void; initial?: string }) {
  const today = tehranToday();
  const [value, setValue] = useState(() => jalaliParts(initial ?? today));
  const date = fromJalali(value.year, value.month, value.day);

  function set(part: 'year' | 'month' | 'day', next: number) {
    const all = { ...value, [part]: next };
    setValue(all);
    const found = fromJalali(all.year, all.month, all.day);
    onChange(found && found <= today ? found : '');
  }

  const thisYear = jalaliParts(today).year;
  const select = `${field} !px-2 flex-1 min-w-0`;

  return (
    <fieldset className="text-sm">
      <legend className="mb-1">{label}</legend>
      <div className="flex gap-2">
        <select aria-label={`روز ${label}`} value={value.day} onChange={(e) => set('day', Number(e.target.value))} className={select}>
          {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{fa(i + 1)}</option>)}
        </select>
        <select aria-label={`ماه ${label}`} value={value.month} onChange={(e) => set('month', Number(e.target.value))} className={select}>
          {months.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
        </select>
        <select aria-label={`سال ${label}`} value={value.year} onChange={(e) => set('year', Number(e.target.value))} className={select}>
          {Array.from({ length: 30 }, (_, i) => <option key={i} value={thisYear - i}>{(thisYear - i).toLocaleString('fa-IR', { useGrouping: false })}</option>)}
        </select>
      </div>
      {(!date || date > today) && <p role="alert" className="text-coral-700 mt-1">این تاریخ درست نیست.</p>}
    </fieldset>
  );
}
