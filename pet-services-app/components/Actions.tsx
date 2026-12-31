'use client';

import { useState } from 'react';
import { Navigation, Phone, Share2 } from 'lucide-react';
import { track } from '@/lib/analytics';
import { card, Sheet } from './ui';

interface Props {
  name: string;
  phone: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  target: string;
  /** Trainers come to you or meet where agreed, so they get no directions. */
  directions?: boolean;
}

export default function Actions({ name, phone, address, lat, lng, target, directions = true }: Props) {
  const [message, setMessage] = useState('');
  const [choosing, setChoosing] = useState(false);
  const point = lat !== null && lng !== null ? `${lat},${lng}` : null;
  const destination = point ?? encodeURIComponent(address ?? name);
  const maps = [
    ...(point ? [
      { label: 'نشان', href: `https://nshn.ir/?lat=${lat}&lng=${lng}` },
      { label: 'بلد', href: `https://balad.ir/location?latitude=${lat}&longitude=${lng}` },
      { label: 'ویز', href: `https://waze.com/ul?ll=${point}&navigate=yes` },
    ] : []),
    { label: 'گوگل مپ', href: `https://www.google.com/maps/dir/?api=1&destination=${destination}` },
  ];
  // These give no way to pass a destination, so the address is copied for pasting.
  const taxis = [
    { label: 'اسنپ', href: 'https://app.snapp.taxi' },
    { label: 'تپسی', href: 'https://app.tapsi.cab' },
  ];

  function openTaxi() {
    track('route_click', target);
    navigator.clipboard?.writeText(address ?? point ?? name).then(
      () => setMessage('آدرس کپی شد؛ آن را در مقصد بچسبانید.'),
      () => setMessage('آدرس کپی نشد.')
    );
  }

  async function share() {
    track('share_click', target);
    const data = { title: name, text: [name, address, phone].filter(Boolean).join('\n'), url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
        setMessage('اطلاعات کپی شد.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setMessage('اشتراک‌گذاری انجام نشد.');
    }
  }

  const style = `${card} py-4 flex flex-col items-center gap-2 text-sm font-bold`;

  return (
    <div>
      <div className={`grid gap-3 ${directions ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <a href={`tel:${(phone ?? '').replace(/[^\d+]/g, '')}`} onClick={() => track('call_click', target)} className={style}>
          <Phone className="text-brand-500" /> تماس
        </a>
        {directions && (
          <button type="button" onClick={() => setChoosing(true)} className={style}>
            <Navigation className="text-brand-500" /> مسیر
          </button>
        )}
        <button type="button" onClick={share} className={style}>
          <Share2 className="text-brand-500" /> اشتراک
        </button>
      </div>
      <p role="status" className="text-sm text-center text-ink-soft mt-2">{message}</p>
      {choosing && (
        <Sheet title="مسیریابی با" onClose={() => setChoosing(false)}>
          <div className="grid grid-cols-2 gap-3">
            {maps.map((m) => (
              <a key={m.label} href={m.href} target="_blank" rel="noopener noreferrer" onClick={() => { track('route_click', target); setChoosing(false); }}
                className="bg-canvas rounded-2xl py-3 text-center font-bold">{m.label}</a>
            ))}
          </div>
          <p className="text-sm text-ink-soft">تاکسی اینترنتی: آدرس کپی می‌شود و باید آن را در مقصد بچسبانید.</p>
          {address && <p className="text-sm">{address}</p>}
          <div className="grid grid-cols-2 gap-3">
            {taxis.map((t) => (
              <a key={t.label} href={t.href} target="_blank" rel="noopener noreferrer" onClick={() => { openTaxi(); setChoosing(false); }}
                className="bg-canvas rounded-2xl py-3 text-center font-bold">{t.label}</a>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
