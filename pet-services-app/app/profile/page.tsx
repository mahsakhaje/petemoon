'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { BellRing, CalendarDays, ChevronLeft, Heart, LogOut, MessageSquareText, MessagesSquare, Pencil, Plus, Scale, Syringe } from 'lucide-react';
import { api, Overview, setToken } from '@/lib/api';
import { useApi, useToken } from '@/lib/hooks';
import { useFavorites } from '@/lib/favorites';
import { daysLeft } from '@/lib/format';
import { card, fa, field, Loading, LoginButton, primary, Sheet } from '@/components/ui';

interface MyReview {
  id: string;
  rating: number;
  comment: string | null;
  targetName: string;
}

const petTones = ['bg-amber-50', 'bg-purple-100', 'bg-brand-50'];
const petIcons = { DOG: '🐶', CAT: '🐱', BIRD: '🐦', OTHER: '🐾' };

export default function ProfilePage() {
  const token = useToken();
  const me = useApi<Overview>(token ? '/users/me/overview' : null);
  const reviews = useApi<{ data: MyReview[] }>(token ? '/users/me/reviews' : null);
  const favorites = useFavorites().length;
  const [sheet, setSheet] = useState<'pet' | 'name' | null>(null);
  const [value, setValue] = useState('');
  const [species, setSpecies] = useState('DOG');
  const [breed, setBreed] = useState('');
  const [failed, setFailed] = useState(false);

  const data = token ? me.data : undefined;
  const name = data && data.user.name !== data.user.phone ? data.user.name : 'کاربر پت‌مون';
  const next = data?.reminders[0];
  const latest = reviews.data?.data[0];

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFailed(false);
    try {
      if (sheet === 'pet') await api('/users/me/pets', { method: 'POST', body: { name: value, species, breed: breed.trim() || null } });
      else await api('/users/me', { method: 'PATCH', body: { name: value } });
      setSheet(null);
      me.reload();
    } catch {
      setFailed(true);
    }
  }

  const open = (kind: 'pet' | 'name') => {
    setValue(kind === 'name' && data ? name : '');
    setBreed('');
    setFailed(false);
    setSheet(kind);
  };

  async function remove() {
    if (!window.confirm('حساب و اطلاعات حیوانات، نظرها و پرسش‌ها و پاسخ‌های شما برای همیشه حذف و رزروهای پیش‌رو لغو می‌شوند. ادامه می‌دهید؟')) return;
    try {
      await api('/users/me', { method: 'DELETE' });
      setToken(null);
    } catch {
      window.alert('حذف حساب انجام نشد.');
    }
  }

  const menu = [
    { href: '/profile/bookings', label: 'رزروهای من', Icon: CalendarDays, count: data ? data.bookings.pending + data.bookings.confirmed : undefined, hot: true },
    { href: '/profile/reminders', label: 'یادآورها', Icon: BellRing, count: data?.reminders.length, hot: true },
    { href: '/profile/health', label: 'پرونده‌ی سلامت', Icon: Scale },
    { href: '/favorites', label: 'علاقه‌مندی‌ها', Icon: Heart, count: favorites },
    { href: '/profile/reviews', label: 'نظرات من', Icon: MessageSquareText, count: data?.reviewCount },
    { href: '/questions?mine=1', label: 'پرسش‌های من', Icon: MessagesSquare },
  ];

  return (
    <div>
      <header className="bg-brand-500 text-white rounded-b-[2rem] px-6 pt-6 pb-7">
        <div className="flex justify-between items-center mb-5">
          <h1 className="text-2xl font-bold">پروفایل</h1>
          {token && <button type="button" onClick={() => { if (window.confirm('آیا مطمئنید که می‌خواهید از حساب خارج شوید؟')) setToken(null); }} aria-label="خروج"><LogOut /></button>}
        </div>
        <div className="flex items-center gap-4">
          <span className="w-20 h-20 rounded-full border-4 border-white bg-brand-600 flex items-center justify-center text-2xl font-bold">
            {data ? name.charAt(0) : '🐾'}
          </span>
          {data ? (
            <div>
              <button type="button" onClick={() => open('name')} className="flex items-center gap-2 text-xl font-bold">
                {name} <Pencil size={16} />
              </button>
              <p className="text-sm text-brand-100">
                {fa(data.pets.length)} حیوان خانگی · عضویت از {new Date(data.user.createdAt).toLocaleDateString('fa-IR', { year: 'numeric' })}
              </p>
            </div>
          ) : (
            <p className="text-brand-100">برای دیدن حیوانات و یادآورها وارد شوید.</p>
          )}
        </div>
      </header>

      <div className="px-6 py-5 space-y-5">
        {token === null && <LoginButton next="/profile" />}
        {token && !data && <Loading error={me.error} />}

        {data && (
          <div className="flex gap-4 overflow-x-auto no-scrollbar">
            {data.pets.map((p, i) => (
              <Link key={p.id} href={`/profile/health?pet=${p.id}`} className="shrink-0 text-center text-sm font-bold">
                <span className={`w-[72px] h-[72px] rounded-3xl flex items-center justify-center text-3xl mb-1 ${petTones[i % 3]}`}>{petIcons[p.species]}</span>
                {p.name}
              </Link>
            ))}
            <button type="button" onClick={() => open('pet')} className="shrink-0 text-center text-sm text-ink-faint">
              <span className="w-[72px] h-[72px] rounded-3xl border-2 border-dashed border-gray-300 flex items-center justify-center mb-1"><Plus /></span>
              افزودن
            </button>
          </div>
        )}

        {next && (
          <div className="bg-coral-50 rounded-3xl p-4 flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-coral-500 text-white flex items-center justify-center shrink-0"><Syringe /></span>
            <span className="flex-1 min-w-0 text-coral-700">
              <b className="block truncate">یادآور {next.title}</b>
              <span className="text-sm">{next.pet.name} · {daysLeft(next.dueAt)}</span>
            </span>
            <Link href="/profile/reminders" aria-label="ویرایش یادآور" className="text-coral-700"><Pencil size={20} /></Link>
            <Link href="/search?type=CLINIC" className="bg-coral-500 text-white rounded-xl px-4 py-2 text-sm font-bold">رزرو</Link>
          </div>
        )}

        <nav className={`${card} overflow-hidden`}>
          {menu.map(({ href, label, Icon, count, hot }) => (
            <Link key={href} href={href} className="flex items-center gap-3 px-5 py-4 border-b border-gray-50 last:border-0">
              <Icon className="text-brand-500" size={22} />
              <b className="flex-1">{label}</b>
              {count !== undefined && <span className={hot && count > 0 ? 'bg-coral-50 text-coral-700 rounded-full px-2.5 text-sm font-bold' : 'text-sm text-ink-faint'}>{fa(count)}</span>}
              <ChevronLeft size={20} className="text-ink-faint" />
            </Link>
          ))}
        </nav>

        <div className="flex justify-center gap-5 text-sm text-ink-faint">
          <Link href="/terms">قوانین استفاده</Link>
          <Link href="/privacy">حریم خصوصی</Link>
          {data && <button type="button" onClick={remove} className="text-coral-700">حذف حساب</button>}
        </div>

        {data && latest && (
          <section>
            <h2 className="font-bold text-lg mb-3">آخرین نظر من</h2>
            <div className={`${card} p-4`}>
              <div className="flex justify-between gap-3">
                <b>{latest.targetName}</b>
                <span className="text-amber-500">{'★'.repeat(latest.rating)}{'☆'.repeat(5 - latest.rating)}</span>
              </div>
              <p className="text-sm text-ink-soft mt-2">{latest.comment}</p>
            </div>
          </section>
        )}
      </div>

      {sheet && (
        <Sheet title={sheet === 'pet' ? 'افزودن حیوان خانگی' : 'ویرایش نام'} onClose={() => setSheet(null)}>
          <form onSubmit={submit} className="space-y-3">
            <input required value={value} onChange={(e) => setValue(e.target.value)} aria-label="نام" placeholder="نام" className={field} />
            {sheet === 'pet' && (
              <select aria-label="گونه" value={species} onChange={(e) => setSpecies(e.target.value)} className={field}>
                <option value="DOG">سگ</option>
                <option value="CAT">گربه</option>
                <option value="BIRD">پرنده</option>
                <option value="OTHER">سایر</option>
              </select>
            )}
            {sheet === 'pet' && (
              <input maxLength={60} value={breed} onChange={(e) => setBreed(e.target.value)} aria-label="نژاد" placeholder="نژاد (اختیاری)" className={field} />
            )}
            <button className={primary}>ذخیره</button>
            {failed && <p role="alert" className="text-sm text-coral-700">ذخیره نشد.</p>}
          </form>
        </Sheet>
      )}
    </div>
  );
}
