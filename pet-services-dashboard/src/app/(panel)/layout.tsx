'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { AuthGuard } from '@/components/auth-guard';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  // The token lives in localStorage, so render only in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const router = useRouter();
  const isProvider = useAuthStore((s) => s.user?.role === 'provider');
  useEffect(() => {
    if (mounted && isProvider) router.replace('/provider');
  }, [mounted, isProvider, router]);

  if (!mounted || isProvider) return null;

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="flex-1 overflow-x-auto p-4 md:p-6">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
