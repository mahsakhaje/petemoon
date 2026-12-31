'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';
import { Provider } from '@/lib/api';
import { useApi, useMounted } from '@/lib/hooks';
import { isOpenNow } from '@/lib/format';
import { tehranToday, weekday } from '@/lib/jalali';
import { byDistance, distanceText, useArea } from '@/lib/location';
import { track } from '@/lib/analytics';
import { card, Empty, Loading, TopBar } from './ui';

export default function Emergency() {
  const mounted = useMounted();
  const area = useArea();
  const { data, error } = useApi<{ data: Provider[] }>('/providers?type=CLINIC&limit=100');
  const today = mounted ? tehranToday() : '';
  const open = byDistance(area, data?.data ?? []).filter(
    (p) => p.contactPhone && isOpenNow(p) && !p.closedDates?.includes(today) && !p.closedWeekdays?.includes(weekday(today))
  );

  return (
    <div>
      <TopBar title="اورژانس" />
      <div className="px-5 py-4 space-y-3">
        <p className="rounded-2xl bg-coral-50 text-coral-700 text-sm p-4">
          در تنگی نفس، تشنج، خونریزی شدید، بی‌هوشی یا خوردن ماده‌ی سمی، منتظر رزرو نمانید: تماس بگیرید و فوراً مراجعه کنید.
        </p>
        <p className="text-xs text-ink-faint">کلینیک‌هایی که طبق ساعت کاری اعلام‌شده الان بازند، به ترتیب فاصله از {area.name}. پیش از حرکت تماس بگیرید.</p>
        {!data || !mounted ? <Loading error={error} /> : open.length === 0 && (
          <Empty>کلینیک بازی پیدا نشد. به نزدیک‌ترین بیمارستان دامپزشکی مراجعه کنید.</Empty>
        )}
        {mounted && open.map((p) => (
          <div key={p.id} className={`${card} p-4 flex items-center gap-3`}>
            <Link href={`/clinic/${p.id}`} className="flex-1 min-w-0">
              <b className="block truncate">{p.name}</b>
              <span className="block text-sm text-ink-soft truncate">{p.address}</span>
              <span className="text-xs text-ink-faint">{p.is24h ? '۲۴ ساعته' : 'الان باز'} · {distanceText(area, p)}</span>
            </Link>
            <a href={`tel:${p.contactPhone}`} onClick={() => track('call_click', `clinic:${p.id}`)} aria-label={`تماس با ${p.name}`}
              className="shrink-0 w-14 h-14 rounded-2xl bg-coral-500 text-white flex items-center justify-center">
              <Phone />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
