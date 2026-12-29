'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@/lib/analytics';

export default function PageViews() {
  const pathname = usePathname();

  useEffect(() => {
    // "/clinic/1" is also recorded against "clinic:1".
    const [, type, id] = pathname.split('/');
    track('page_view', id && type !== 'online-visit' ? `${type}:${id}` : undefined);
  }, [pathname]);

  return null;
}
