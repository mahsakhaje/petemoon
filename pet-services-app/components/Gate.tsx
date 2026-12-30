'use client';

import { useToken } from '@/lib/hooks';
import { Loading, LoginButton, TopBar } from './ui';

export default function Gate({ title, path, children }: { title: string; path: string; children: React.ReactNode }) {
  const token = useToken();
  return (
    <div>
      <TopBar title={title} />
      <div className="px-5 py-5 space-y-4">
        {token === undefined ? <Loading /> : token ? children : <LoginButton next={path} />}
      </div>
    </div>
  );
}
