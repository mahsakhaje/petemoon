'use client';

import { useState } from 'react';
import { Navigation, Phone, Share2 } from 'lucide-react';
import { track } from '@/lib/analytics';
import { card } from './ui';

interface Props {
  name: string;
  phone: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  target: string;
}

export default function Actions({ name, phone, address, lat, lng, target }: Props) {
  const [message, setMessage] = useState('');
  const destination = lat !== null && lng !== null ? `${lat},${lng}` : encodeURIComponent(address ?? name);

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
      <div className="grid grid-cols-3 gap-3">
        <a href={`tel:${(phone ?? '').replace(/[^\d+]/g, '')}`} onClick={() => track('call_click', target)} className={style}>
          <Phone className="text-brand-500" /> تماس
        </a>
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`} target="_blank" rel="noopener noreferrer"
          onClick={() => track('route_click', target)} className={style}>
          <Navigation className="text-brand-500" /> مسیر
        </a>
        <button type="button" onClick={share} className={style}>
          <Share2 className="text-brand-500" /> اشتراک
        </button>
      </div>
      <p role="status" className="text-sm text-center text-ink-soft mt-2">{message}</p>
    </div>
  );
}
