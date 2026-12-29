'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';

export default function BookingButton({ target }: { target: string }) {
  const [clicked, setClicked] = useState(false);

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => {
          setClicked(true);
          track('booking_click', target);
        }}
        className="w-full bg-orange-500 text-white rounded-xl py-3 font-medium hover:bg-orange-600 transition-colors"
      >
        رزرو نوبت
      </button>
      <p role="status" className="text-sm text-center text-gray-600 mt-2">
        {clicked ? 'رزرو آنلاین به‌زودی فعال می‌شود. فعلاً تماس بگیرید.' : ''}
      </p>
    </div>
  );
}
