'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpLeft, Bed, ChevronLeft, GraduationCap, History, LayoutGrid, Search, SquarePlus, TreePine } from 'lucide-react';
import { Park, Provider, routes } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { byDistance, distanceText, useArea } from '@/lib/location';
import { BackButton, card, Empty, fa, Loading, Photo, RatingLine } from '@/components/ui';
import { DiscountBadge } from '@/components/Price';
import { bestDiscount } from '@/lib/price';

const chips = [
  { key: '', label: 'همه', Icon: LayoutGrid },
  { key: 'CLINIC', label: 'کلینیک', Icon: SquarePlus },
  // پت‌شاپ در نسخه‌ی اول غیرفعال است
  // { key: 'SHOP', label: 'پت‌شاپ', Icon: Store },
  { key: 'place', label: 'مکان', Icon: TreePine },
  { key: 'TRAINER', label: 'مربی', Icon: GraduationCap },
  { key: 'BOARDING', label: 'پانسیون', Icon: Bed },
];
const RECENT = 'recent-searches';

interface Result {
  id: string;
  group: string;
  href: string;
  name: string;
  words: string;
  image: string | null;
  rating: number | null;
  lat: number | null;
  lng: number | null;
  tags: string[];
  discount: number;
}

const titles: Record<string, string> = { CLINIC: 'کلینیک‌ها', SHOP: 'پت‌شاپ‌ها', park: 'پارک‌ها', BOARDING: 'پانسیون‌ها', TRAINER: 'مربی‌ها' };

export default function SearchPage() {
  const providers = useApi<{ data: Provider[] }>('/providers?limit=100');
  const parks = useApi<{ data: Park[] }>('/parks');
  const area = useArea();
  const [type, setType] = useState('');
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setType(new URLSearchParams(window.location.search).get('type') ?? '');
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT) ?? '[]');
      if (Array.isArray(saved)) setRecent(saved.filter((v) => typeof v === 'string'));
    } catch {
      // ignore unreadable storage
    }
  }, []);

  function remember() {
    const value = query.trim();
    if (!value) return;
    const next = [value, ...recent.filter((r) => r !== value)].slice(0, 4);
    setRecent(next);
    try {
      localStorage.setItem(RECENT, JSON.stringify(next));
    } catch {
      // not saved
    }
  }

  const results: Result[] = [
    ...(providers.data?.data ?? []).map((p) => ({
      id: p.id, group: p.type, href: `/${routes[p.type]}/${p.id}`, name: p.name, image: p.imageUrl, rating: p.rating, lat: p.lat, lng: p.lng,
      tags: p.services.slice(0, 3).map((s) => s.name),
      discount: bestDiscount(p.services),
      words: [p.name, p.address, p.specialty, p.is24h && '۲۴ ساعته', bestDiscount(p.services) > 0 && 'تخفیف', titles[p.type], ...p.services.map((s) => s.name), ...p.features].join(' '),
    })),
    ...(parks.data?.data ?? []).map((p) => ({
      id: p.id, group: 'park', href: `/park/${p.id}`, name: p.name, image: p.imageUrl, rating: p.rating, lat: p.lat, lng: p.lng,
      discount: 0, tags: p.features.slice(0, 3), words: [p.name, p.address, ...p.features].join(' '),
    })),
  ];
  // Persian and Arabic forms of the same letter or digit should match.
  const normal = (s: string) => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]).toLowerCase();
  const words = normal(query).split(/\s+/).filter(Boolean);
  const visible = byDistance(area, results).filter(
    (r) => (!type || (type === 'place' ? r.group === 'park' || r.group === 'BOARDING' : r.group === type)) && words.every((w) => normal(r.words).includes(w))
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="flex gap-3 px-5 pt-5">
        <BackButton className="bg-canvas" />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); remember(); }} className="flex-1 flex items-center gap-3 bg-canvas rounded-2xl px-4">
          <Search className="text-ink-faint" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} aria-label="جستجو"
            placeholder="جستجوی کلینیک، پانسیون، مربی…" className="flex-1 min-w-0 bg-transparent outline-none" />
        </form>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar px-5 py-4">
        {chips.map(({ key, label, Icon }) => (
          <button key={key} type="button" onClick={() => setType(key)} aria-pressed={type === key}
            className={`shrink-0 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold ${type === key ? 'bg-brand-500 text-white' : 'bg-canvas'}`}>
            <Icon size={18} /> {label}
          </button>
        ))}
      </div>

      <div className="px-5 pb-8 space-y-6">
        {!query && recent.length > 0 && (
          <section>
            <h2 className="font-bold mb-2">جستجوهای اخیر</h2>
            {recent.map((r) => (
              <button key={r} type="button" onClick={() => setQuery(r)} className="w-full flex items-center gap-3 py-3">
                <History size={20} className="text-ink-faint" />
                <span className="flex-1 text-right">{r}</span>
                <ArrowUpLeft size={18} className="text-ink-faint" />
              </button>
            ))}
          </section>
        )}
        {!providers.data || !parks.data ? (
          <Loading error={providers.error ?? parks.error} />
        ) : visible.length === 0 ? (
          <Empty>نتیجه‌ای پیدا نشد.</Empty>
        ) : (
          Object.keys(titles).map((group) => {
            const list = visible.filter((r) => r.group === group);
            if (list.length === 0) return null;
            return (
              <section key={group} className="space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-bold text-lg">{titles[group]}</h2>
                  <span className="text-sm text-ink-soft">{fa(list.length)} نتیجه</span>
                </div>
                {list.map((r) => (
                  <Link key={r.id} href={r.href} onClick={remember} className={`${card} p-3 flex items-center gap-3`}>
                    <Photo url={r.image} className="w-20 h-20 rounded-2xl shrink-0" />
                    <span className="flex-1 min-w-0">
                      <b className="block truncate">{r.name}</b>
                      <DiscountBadge percent={r.discount} />
                      <RatingLine rating={r.rating} distance={distanceText(area, r)} />
                      <span className="flex gap-1.5 mt-1 overflow-hidden">
                        {r.tags.map((t) => <span key={t} className="bg-brand-50 text-brand-700 rounded-lg px-2 py-0.5 text-xs whitespace-nowrap">{t}</span>)}
                      </span>
                    </span>
                    <ChevronLeft className="text-ink-faint shrink-0" />
                  </Link>
                ))}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
