'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, Bed, BriefcaseMedical, Check, ChevronLeft, GraduationCap, Minus, Plus, Users, Utensils, Video } from 'lucide-react';
import { api, ApiError, Provider, ProviderType, routes, toman } from '@/lib/api';
import { useApi, useMounted, useToken } from '@/lib/hooks';
import { distanceText, useArea } from '@/lib/location';
import { openBadge } from '@/lib/format';
import { lowestPrice, priceOf } from '@/lib/price';
import Price from './Price';
import Actions from './Actions';
import BookingSheet from './BookingSheet';
import Reviews from './Reviews';
import { BackButton, card, fa, Heartbutton, Loading, LoginButton, Photo, primary, RatingLine, StickyAction } from './ui';

export default function ProviderDetail({ id, type, initial }: { id: string; type: ProviderType; initial?: Provider }) {
  const { data: provider, error, reload } = useApi<Provider>(`/providers/${encodeURIComponent(id)}`, initial);
  const mounted = useMounted();
  const area = useArea();
  const [booking, setBooking] = useState<{ serviceId?: string } | null>(null);

  // "Book again" arrives with ?book=<service id>.
  useEffect(() => {
    const serviceId = new URLSearchParams(window.location.search).get('book');
    if (serviceId) setBooking({ serviceId });
  }, []);

  if (error instanceof ApiError && error.status === 404) return <p className="px-6 py-16 text-center">این مورد پیدا نشد.</p>;
  if (!provider) return <Loading error={error} />;
  if (provider.type !== type) return <p className="px-6 py-16 text-center">این مورد پیدا نشد.</p>;

  const route = routes[type];
  const badge = mounted ? openBadge(provider) : null;
  const distance = distanceText(area, provider);
  const cheapest = lowestPrice(provider.services);
  const reviews = <Reviews targetType="PROVIDER" targetId={provider.id} onChange={reload} />;
  const info = (provider.address || provider.hours) && (
    <div className={`${card} p-4 text-sm text-ink-soft space-y-1`}>
      <p>{provider.address}</p>
      <p>{provider.hours}</p>
    </div>
  );
  const actions = (
    <Actions name={provider.name} phone={provider.contactPhone} address={provider.address} lat={provider.lat} lng={provider.lng}
      target={`${route}:${provider.id}`} directions={type !== 'TRAINER'} />
  );
  const top = (
    <div className="absolute inset-x-4 top-4 flex justify-between">
      <BackButton />
      <Heartbutton type={route} id={provider.id} />
    </div>
  );

  return (
    <div>
      {type === 'TRAINER' ? (
        <>
          <div className="relative h-60 bg-gradient-to-l from-[#e69a1f] to-[#efb23c]">{top}</div>
          <Photo url={provider.imageUrl} round className="relative -mt-8 mr-6 w-24 h-24 border-4 border-white shadow-card" />
        </>
      ) : (
        <div className="relative h-64">
          <Photo url={provider.imageUrl} className="w-full h-full" />
          {top}
          <span className={`absolute bottom-4 left-5 rounded-full px-4 py-1.5 text-sm font-bold ${type === 'BOARDING' ? 'bg-white' : badge?.tone ?? 'hidden'}`}>
            {type === 'BOARDING' ? 'پانسیون' : badge?.text}
          </span>
        </div>
      )}

      <div className="px-6 py-5 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">{provider.name}</h1>
          {type === 'TRAINER' && <p className="text-ink-soft mb-2">{provider.specialty}</p>}
          {type === 'BOARDING' && (
            <p className="text-ink-soft mb-2">
              {[provider.features[0], cheapest && `هر شب ${toman(cheapest)}`].filter(Boolean).join(' · ')}
            </p>
          )}
          <RatingLine rating={provider.rating} count={provider.reviewCount}
            distance={type === 'TRAINER' ? (provider.studentCount ? `${fa(provider.studentCount)} شاگرد آموزش‌دیده` : null) : distance} />
        </div>

        {type === 'CLINIC' && (
          <>
            {actions}
            <section>
              <h2 className="text-lg font-bold mb-3">خدمات</h2>
              <div className="flex flex-wrap gap-2">
                {provider.services.map((s) => (
                  <button key={s.id} type="button" onClick={() => setBooking({ serviceId: s.id })}
                    className="bg-white border border-gray-100 rounded-full px-4 py-2 text-sm">
                    {s.name} · <Price service={s} />
                  </button>
                ))}
              </div>
            </section>
            {!!provider.doctors?.length && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold">پزشکان</h2>
                {provider.doctors.map((d) => (
                  <Link key={d.id} href={`/doctor/${d.id}`} className={`${card} p-4 flex items-center justify-between`}>
                    <span>
                      <b className="block">{d.name}</b>
                      <RatingLine rating={d.rating} count={d.reviewCount} />
                    </span>
                    <ChevronLeft className="text-ink-faint" />
                  </Link>
                ))}
              </section>
            )}
            {reviews}
            {info}
          </>
        )}

        {type === 'BOARDING' && (
          <>
            {provider.features.length > 0 && (
              <section>
                <h2 className="text-lg font-bold mb-3">امکانات</h2>
                <div className="grid grid-cols-4 gap-3">
                  {provider.features.map((f) => {
                    const Icon = f.includes('دوربین') ? Video : f.includes('اتاق') ? Bed : f.includes('غذا') ? Utensils : f.includes('پزشک') ? BriefcaseMedical : Check;
                    return (
                      <div key={f} className={`${card} !rounded-2xl p-2 py-3 flex flex-col items-center gap-2 text-center text-xs`}>
                        <Icon className="text-brand-500" /> {f}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
            <section>
              <h2 className="text-lg font-bold mb-3">تعرفه</h2>
              <div className="space-y-3">
                {provider.services.map((s) => (
                  <div key={s.id} className={`${card} p-5 flex justify-between items-center gap-3`}>
                    <span>
                      <b className="block">{s.name}</b>
                      <span className="text-sm text-ink-soft">{s.description}</span>
                    </span>
                    <span className="shrink-0 text-left"><Price service={s} className="text-brand-600 text-lg" /></span>
                  </div>
                ))}
              </div>
            </section>
            {actions}
            {reviews}
            {info}
          </>
        )}

        {type === 'TRAINER' && (
          <>
            <div className="grid grid-cols-3 gap-3">
              {[
                { Icon: GraduationCap, value: provider.experienceYears ? `${fa(provider.experienceYears)} سال` : '—', label: 'تجربه' },
                { Icon: Users, value: provider.studentCount ? fa(provider.studentCount) : '—', label: 'شاگرد' },
                { Icon: Award, value: provider.rating ? fa(provider.rating) : '—', label: 'امتیاز' },
              ].map(({ Icon, value, label }) => (
                <div key={label} className={`${card} p-4 flex flex-col items-center gap-1`}>
                  <span className="bg-amber-50 text-amber-700 rounded-xl p-2"><Icon size={22} /></span>
                  <b>{value}</b>
                  <span className="text-xs text-ink-soft">{label}</span>
                </div>
              ))}
            </div>
            <section className="space-y-3">
              <h2 className="text-lg font-bold">دوره‌های آموزشی</h2>
              {provider.services.map((s) => (
                <div key={s.id} className={`${card} p-4 space-y-3`}>
                  <div className="flex justify-between gap-3">
                    <b>{s.name}</b>
                    {s.sessions && <span className="bg-amber-50 text-amber-700 rounded-full px-3 py-1 text-xs font-bold shrink-0">{fa(s.sessions)} جلسه</span>}
                  </div>
                  <div className="flex justify-between items-center">
                    <Price service={s} />
                    <button type="button" onClick={() => setBooking({ serviceId: s.id })} className="bg-brand-50 text-brand-700 rounded-xl px-4 py-2 text-sm font-bold">ثبت‌نام</button>
                  </div>
                </div>
              ))}
            </section>
            {actions}
            {reviews}
          </>
        )}

        {type === 'SHOP' && (
          <>
            {actions}
            <Order provider={provider} />
            {reviews}
            {info}
          </>
        )}
      </div>

      {type !== 'SHOP' && (
        <StickyAction>
          <button type="button" onClick={() => setBooking({})} className={primary}>
            {type === 'CLINIC' ? 'رزرو نوبت ویزیت' : type === 'BOARDING' ? 'رزرو اقامت' : 'مشاوره و رزرو جلسه'}
          </button>
        </StickyAction>
      )}
      {booking && (
        <BookingSheet provider={provider} initial={booking.serviceId} onClose={() => setBooking(null)}
          title={type === 'BOARDING' ? 'رزرو اقامت' : type === 'TRAINER' ? 'رزرو جلسه' : 'رزرو نوبت'} />
      )}
    </div>
  );
}

function Order({ provider }: { provider: Provider }) {
  const token = useToken();
  const pathname = usePathname();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const items = Object.entries(counts).filter(([, n]) => n > 0).map(([serviceId, quantity]) => ({ serviceId, quantity }));
  const total = provider.services.reduce((sum, s) => sum + priceOf(s).now * (counts[s.id] ?? 0), 0);
  const change = (id: string, by: number) => setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + by) }));

  async function submit() {
    setBusy(true);
    setMessage('');
    try {
      await api('/orders', { method: 'POST', body: { providerId: provider.id, items } });
      setCounts({});
      setMessage('سفارش ثبت شد. پرداخت آنلاین هنوز فعال نیست.');
    } catch {
      setMessage('ثبت سفارش انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">محصولات</h2>
      {provider.services.map((s) => (
        <div key={s.id} className={`${card} p-4 flex items-center justify-between gap-3`}>
          <span>
            <b className="block">{s.name}</b>
            <Price service={s} className="text-sm text-brand-600" />
          </span>
          <span className="flex items-center gap-3">
            <button type="button" onClick={() => change(s.id, 1)} aria-label={`افزودن ${s.name}`} className="w-9 h-9 rounded-xl bg-brand-500 text-white flex items-center justify-center"><Plus size={18} /></button>
            {fa(counts[s.id] ?? 0)}
            <button type="button" onClick={() => change(s.id, -1)} aria-label={`کم‌کردن ${s.name}`} className="w-9 h-9 rounded-xl bg-canvas flex items-center justify-center"><Minus size={18} /></button>
          </span>
        </div>
      ))}
      <p role="status" className="text-sm text-center">{message}</p>
      <StickyAction>
        {token ? (
          <button type="button" onClick={submit} disabled={busy || items.length === 0} className={primary}>
            ثبت سفارش {total > 0 && `(${toman(total)})`}
          </button>
        ) : (
          <LoginButton next={pathname}>برای سفارش وارد شوید</LoginButton>
        )}
      </StickyAction>
    </section>
  );
}
