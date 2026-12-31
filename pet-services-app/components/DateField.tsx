'use client';

import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, dayNumber, longDate, monthKey, monthName, tehranToday, weekColumn } from '@/lib/jalali';
import { field } from './ui';

/** A Persian calendar. `from` and `days` set which dates can be chosen. */
export default function DateField({ label, value, onChange, from, days = 60, disabled }: {
  label: string;
  value: string;
  onChange: (date: string) => void;
  from?: string;
  days?: number;
  disabled?: (date: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const first = from ?? tehranToday();
  const months: string[][] = [];
  if (open) {
    let key = '';
    for (let i = 0; i < days; i++) {
      const date = addDays(first, i);
      if (monthKey(date) !== key) {
        key = monthKey(date);
        months.push([]);
      }
      months[months.length - 1].push(date);
    }
  }
  const month = months[Math.min(page, months.length - 1)];
  const arrow = 'p-2 rounded-xl disabled:opacity-30';

  return (
    <div className="text-sm">
      <span className="block mb-1">{label}</span>
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={`${field} flex justify-between items-center`}>
        <span className={value ? '' : 'text-ink-faint'}>{value ? longDate(value) : 'انتخاب تاریخ'}</span>
        <CalendarDays size={18} className="text-brand-500" />
      </button>
      {open && month && (
        <div role="group" aria-label={`تقویم ${label}`} className="mt-2 rounded-2xl border border-gray-100 bg-white p-3">
          <div className="flex items-center justify-between mb-2">
            <button type="button" aria-label="ماه قبل" disabled={page === 0} onClick={() => setPage(page - 1)} className={arrow}><ChevronRight size={18} /></button>
            <b>{monthName(month[0])}</b>
            <button type="button" aria-label="ماه بعد" disabled={page >= months.length - 1} onClick={() => setPage(page + 1)} className={arrow}><ChevronLeft size={18} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((d) => <span key={d} className="text-xs text-ink-faint">{d}</span>)}
            {month.map((date, i) => (
              <button key={date} type="button" data-date={date} aria-label={longDate(date)} aria-pressed={date === value}
                disabled={disabled?.(date)} style={i === 0 ? { gridColumnStart: weekColumn(date) + 1 } : undefined}
                onClick={() => { onChange(date); setOpen(false); }}
                className={`h-9 rounded-xl disabled:text-gray-300 ${date === value ? 'bg-brand-500 text-white' : 'enabled:bg-canvas'}`}>
                {dayNumber(date)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
