'use client';

import { useFavorites } from '@/lib/favorites';

export default function FavoritesCount() {
  const count = useFavorites().length;
  return (
    <span className="bg-orange-100 text-orange-700 text-xs font-bold rounded-full px-2 py-0.5 ml-2">
      {count.toLocaleString('fa-IR')}
    </span>
  );
}
