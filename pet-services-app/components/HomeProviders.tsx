'use client';

import Link from 'next/link';
import { Provider, ProviderType, routes } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import ProviderImage from './ProviderImage';
import Status from './Status';

export default function HomeProviders({ type, title }: { type: ProviderType; title: string }) {
  const { data, error } = useApi<{ data: Provider[] }>(`/providers?type=${type}&limit=2`);

  return (
    <section className="px-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800">{title}</h2>
        <Link href={`/${routes[type]}`} className="text-orange-500 text-sm font-medium">مشاهده همه</Link>
      </div>
      {!data ? (
        <Status error={error} />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {data.data.map((p) => (
            <Link key={p.id} href={`/${routes[type]}/${p.id}`} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <ProviderImage url={p.imageUrl} name={p.name} className="w-full h-40" />
              <h3 className="p-4 font-semibold text-gray-800 line-clamp-1">{p.name}</h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
