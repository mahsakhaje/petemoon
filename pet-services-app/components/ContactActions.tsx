'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';

interface Props {
  name: string;
  phone: string;
  address: string;
  target: string;
}

export default function ContactActions({ name, phone, address, target }: Props) {
  const [message, setMessage] = useState('');
  const route = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

  async function share() {
    track('share_click', target);
    const data = { title: name, text: `${name}\n${address}\n${phone}`, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
        setMessage('اطلاعات کلینیک کپی شد.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setMessage('اشتراک‌گذاری انجام نشد.');
    }
  }

  const style = 'rounded-xl py-3 font-medium text-center transition-colors';

  return (
    <div className="mb-4">
      <div className="grid grid-cols-3 gap-3">
        <a onClick={() => track('call_click', target)} href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`${style} bg-navy-700 text-white`}>
          تماس
        </a>
        <a onClick={() => track('route_click', target)} href={route} target="_blank" rel="noopener noreferrer" className={`${style} bg-navy-50 text-navy-700`}>
          مسیر
        </a>
        <button type="button" onClick={share} className={`${style} bg-navy-50 text-navy-700`}>
          اشتراک
        </button>
      </div>
      <p role="status" className="text-sm text-center text-gray-600 mt-2">{message}</p>
    </div>
  );
}
