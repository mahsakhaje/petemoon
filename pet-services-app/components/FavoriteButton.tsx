'use client';

import { FavoriteType, toggleFavorite, useFavorites } from '@/lib/favorites';

export default function FavoriteButton({ type, id }: { type: FavoriteType; id: number | string }) {
  const saved = useFavorites().includes(`${type}:${id}`);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(type, id)}
      aria-pressed={saved}
      aria-label={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
      className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg"
    >
      <svg
        className={`w-6 h-6 ${saved ? 'text-red-500' : 'text-gray-800'}`}
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </button>
  );
}
