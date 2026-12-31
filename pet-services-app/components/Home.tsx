'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, ChevronDown, ChevronLeft, MapPin, Siren, Search, Stethoscope } from 'lucide-react';
import { Overview, Park, Provider, routes, toman } from '@/lib/api';
import { useApi, useMounted, useToken } from '@/lib/hooks';
import { AREAS, byDistance, distanceText, setArea, useArea } from '@/lib/location';
import { openBadge } from '@/lib/format';
import { card, fa, Heartbutton, Loading, Photo, RatingLine, SectionTitle, Sheet } from '@/components/ui';
import { DiscountBadge } from '@/components/Price';
import { bestDiscount, priceOf } from '@/lib/price';

export default function Home({ initialProviders, initialParks }: { initialProviders?: { data: Provider[] }; initialParks?: { data: Park[] } }) {
  const mounted = useMounted();
  const token = useToken();
  const me = useApi<Overview>(token ? '/users/me/overview' : null);
  const providers = useApi<{ data: Provider[] }>('/providers?limit=100', initialProviders);
  const parks = useApi<{ data: Park[] }>('/parks', initialParks);
  const area = useArea();
  const [picking, setPicking] = useState(false);

  const user = token ? me.data?.user : undefined;
  const name = user && user.name !== user.phone ? user.name.split(' ')[0] : '';
  const soon = token && me.data?.reminders.some((r) => new Date(r.dueAt).getTime() - Date.now() < 7 * 86_400_000);
  const all = byDistance(area, providers.data?.data ?? []);
  const of = (type: Provider['type']) => all.filter((p) => p.type === type);
  const park = byDistance(area, parks.data?.data ?? [])[0];
  const boarding = of('BOARDING')[0];

  function locate() {
    navigator.geolocation?.getCurrentPosition((pos) => {
      setArea({ name: 'موقعیت من', lat: pos.coords.latitude, lng: pos.coords.longitude });
      setPicking(false);
    });
  }

  const carousel = (type: 'CLINIC' | 'SHOP', title: string) => (
    <section>
      <div className="px-6"><SectionTitle href={`/search?type=${type}`}>{title}</SectionTitle></div>
      <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 pb-3">
        {of(type).slice(0, 6).map((p) => {
          const badge = mounted ? openBadge(p) : null;
          return (
            <Link key={p.id} href={`/${routes[p.type]}/${p.id}`} className={`${card} w-64 shrink-0 p-3`}>
              <div className="relative">
                <Photo url={p.imageUrl} className="w-full h-32 rounded-2xl" />
                <Heartbutton type={routes[p.type]} id={p.id} className="absolute top-2 left-2 w-9 h-9 bg-white !rounded-full" />
                <DiscountBadge percent={bestDiscount(p.services)} className="absolute top-3 right-3" />
                {badge && <span className={`absolute bottom-2 left-2 rounded-xl px-3 py-1 text-xs font-bold ${badge.tone}`}>{badge.text}</span>}
              </div>
              <h3 className="font-bold mt-3 mb-1 truncate">{p.name}</h3>
              <div className="flex justify-between">
                <RatingLine rating={p.rating} count={p.reviewCount} />
                <span className="text-xs text-ink-faint">{distanceText(area, p)}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );

  const row = (href: string, image: string | null, title: string, line: string, rating: number | null, count: number) => (
    <Link href={href} className={`${card} p-3 flex items-center gap-4`}>
      <Photo url={image} className="w-20 h-20 rounded-2xl shrink-0" />
      <span className="flex-1 min-w-0">
        <b className="block truncate">{title}</b>
        <span className="block text-sm text-ink-faint truncate">{line}</span>
        <RatingLine rating={rating} count={count} />
      </span>
      <ChevronLeft className="text-ink-faint shrink-0" />
    </Link>
  );

  return (
    <div>
      <header className="sticky top-0 z-20 bg-brand-500 text-white rounded-b-[2rem] px-6 pt-5 pb-6">
        <div className="flex items-center gap-3 mb-5">
          <Link href="/profile" aria-label="پروفایل" className="w-12 h-12 rounded-full border-2 border-white bg-brand-600 flex items-center justify-center font-bold">
            {name.charAt(0) || '🐾'}
          </Link>
          <div className="flex-1">
            <p className="text-brand-100 text-sm">سلام {name} 👋</p>
            <button type="button" onClick={() => setPicking(true)} className="flex items-center gap-1 font-bold">
              <MapPin size={17} /> {area.name} <ChevronDown size={17} />
            </button>
          </div>
          <Link href="/profile/reminders" aria-label="یادآورها" className="relative w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
            <Bell />
            {soon && <span className="absolute top-2.5 left-3 w-2.5 h-2.5 rounded-full bg-coral-500" />}
          </Link>
        </div>
        <Link href="/search" className="flex items-center gap-3 bg-white text-ink-faint rounded-2xl px-4 py-4 shadow-card">
          <Search /> جستجوی کلینیک، پانسیون، مربی…
        </Link>
      </header>

      <div className="py-5 space-y-7">
        <Link href="/emergency" className="mx-6 flex items-center gap-3 rounded-2xl bg-coral-50 text-coral-700 px-4 py-3">
          <Siren />
          <span className="flex-1"><b className="block text-sm">وضعیت اورژانسی؟</b><span className="text-xs">کلینیک‌های باز نزدیک شما</span></span>
          <ChevronLeft size={18} />
        </Link>

        <div className="mx-6 relative overflow-hidden rounded-3xl bg-gradient-to-l from-brand-600 to-brand-500 text-white p-6">
          <h2 className="text-xl font-bold mb-2">ویزیت آنلاین دامپزشک</h2>
          <p className="text-brand-100 text-sm max-w-[13rem] mb-4">پاسخ به سوالات سلامت حیوان شما</p>
          <Link href="/questions" className="relative z-10 inline-block bg-white text-brand-600 rounded-2xl px-5 py-2.5 font-bold text-sm">شروع گفتگو</Link>
          <Stethoscope size={120} className="absolute -bottom-6 left-2 text-white/20" />
        </div>

        {!providers.data ? (
          <Loading error={providers.error} />
        ) : (
          <>
            {carousel('CLINIC', 'کلینیک‌های نزدیک')}

            <section className="px-6 space-y-3">
              <SectionTitle href="/search?type=place">پارک و پانسیون</SectionTitle>
              {park && row(`/park/${park.id}`, park.imageUrl, park.name, park.features.slice(0, 3).join(' · '), park.rating, park.reviewCount)}
              {boarding && row(`/boarding/${boarding.id}`, boarding.imageUrl, boarding.name,
                [boarding.features[0], boarding.services[0] && `هر شب ${toman(priceOf(boarding.services[0]).now)}`,
                  bestDiscount(boarding.services) && `${fa(bestDiscount(boarding.services))}٪ تخفیف`].filter(Boolean).join(' · '),
                boarding.rating, boarding.reviewCount)}
            </section>

            <section>
              <div className="px-6"><SectionTitle href="/search?type=TRAINER">مربیان سگ و گربه</SectionTitle></div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 pb-3">
                {of('TRAINER').map((p) => (
                  <Link key={p.id} href={`/trainer/${p.id}`} className={`${card} w-44 shrink-0 p-4 flex flex-col items-center text-center`}>
                    <Photo url={p.imageUrl} round className="w-20 h-20 mb-3" />
                    <b className="truncate max-w-full">{p.name}</b>
                    <span className="text-xs text-ink-faint mb-2 truncate max-w-full">{p.specialty}</span>
                    <RatingLine rating={p.rating} />
                    <DiscountBadge percent={bestDiscount(p.services)} className="mt-2" />
                  </Link>
                ))}
              </div>
            </section>

            {/* پت‌شاپ در نسخه‌ی اول غیرفعال است؛ برای برگرداندن این خط را از کامنت درآورید.
            {carousel('SHOP', 'پت‌شاپ‌ها')} */}
          </>
        )}
      </div>

      {picking && (
        <Sheet title="محله‌ی شما" onClose={() => setPicking(false)}>
          <button type="button" onClick={locate} className="w-full text-right font-bold text-brand-600 py-2">استفاده از موقعیت من</button>
          {AREAS.map((a) => (
            <button key={a.name} type="button" onClick={() => { setArea(a); setPicking(false); }} className="w-full text-right py-2 border-t border-gray-100">
              {a.name}
            </button>
          ))}
        </Sheet>
      )}
    </div>
  );
}
