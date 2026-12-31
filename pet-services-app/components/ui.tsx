'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Heart, Star, X } from 'lucide-react';
import { mediaUrl } from '@/lib/api';
import { FavoriteType, toggleFavorite, useFavorites } from '@/lib/favorites';

export const fa = (n: number) => n.toLocaleString('fa-IR', { maximumFractionDigits: 1 });

export function Photo({ url: stored, className, round }: { url?: string | null; className: string; round?: boolean }) {
  const url = mediaUrl(stored);
  // Remember which address failed, so a new one is tried again.
  const [failed, setFailed] = useState<string | null>(null);
  const shape = round ? 'rounded-full' : '';
  return url && failed !== url ? (
    <img src={url} alt="" onError={() => setFailed(url)} ref={(img) => { if (img?.complete && img.naturalWidth === 0) setFailed(url); }}
      className={`object-cover ${shape} ${className}`} />
  ) : (
    <div aria-hidden className={`stripes ${shape} ${className}`} />
  );
}

export function RatingLine({ rating, count, distance }: { rating: number | null; count?: number; distance?: string | null }) {
  return (
    <span className="flex items-center gap-1 text-sm">
      <Star size={15} className="text-amber-500" />
      {rating ? <b>{fa(rating)}</b> : <span className="text-ink-soft">تازه</span>}
      {!!rating && count !== undefined && <span className="text-ink-soft">({fa(count)} نظر)</span>}
      {distance && <span className="text-ink-soft">· {distance}</span>}
    </span>
  );
}

export function BackButton({ className = 'bg-white shadow-card', fallback = '/' }: { className?: string; fallback?: string }) {
  const router = useRouter();
  return (
    <button type="button" aria-label="بازگشت" onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center ${className}`}>
      <ArrowRight size={24} />
    </button>
  );
}

export function Heartbutton({ type, id, className = 'bg-white shadow-card w-12 h-12' }: { type: FavoriteType; id: string; className?: string }) {
  const saved = useFavorites().includes(`${type}:${id}`);
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
      onClick={(e) => { e.preventDefault(); toggleFavorite(type, id); }}
      className={`rounded-2xl flex items-center justify-center text-coral-500 ${className}`}>
      <Heart size={22} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}

export function SectionTitle({ children, href }: { children: React.ReactNode; href?: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-lg font-bold">{children}</h2>
      {href && <Link href={href} className="text-sm font-medium text-brand-500">مشاهده همه</Link>}
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="bg-brand-500 text-white px-6 pt-8 pb-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="text-brand-100 mt-1">{subtitle}</p>}
    </header>
  );
}

export function TopBar({ title }: { title: string }) {
  return (
    <header className="flex items-center gap-4 px-5 py-4 bg-white">
      <BackButton className="bg-canvas" />
      <h1 className="text-lg font-bold">{title}</h1>
    </header>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[85vh] overflow-y-auto bg-white rounded-t-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="بستن"><X size={22} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const primary = 'w-full bg-brand-500 text-white rounded-2xl py-4 font-bold disabled:opacity-50';
export const field = 'w-full bg-canvas rounded-2xl px-4 py-3 outline-brand-500';
export const card = 'bg-white rounded-3xl shadow-card';

export function StickyAction({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-28" />
      <div className="fixed bottom-0 inset-x-0 z-20">
        <div className="max-w-md mx-auto bg-white border-t border-gray-100 p-4">{children}</div>
      </div>
    </>
  );
}

export function Loading({ error }: { error?: Error }) {
  return (
    <p role="status" className="px-6 py-10 text-center text-sm text-ink-soft">
      {error ? 'ارتباط با سرور برقرار نشد.' : 'در حال بارگذاری…'}
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-8 text-center text-sm text-ink-soft">{children}</p>;
}

export function LoginButton({ next, children = 'ورود / ثبت‌نام' }: { next: string; children?: React.ReactNode }) {
  return <Link href={`/login?next=${next}`} className={`${primary} block text-center`}>{children}</Link>;
}
