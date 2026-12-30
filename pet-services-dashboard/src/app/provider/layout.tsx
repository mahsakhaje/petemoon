'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { useAuthStore } from '@/store/auth.store';
import { Me, navFor, typeLabels } from '@/lib/provider';

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isProvider = user?.role === 'provider';
  useEffect(() => {
    if (mounted && user && !isProvider) router.replace('/dashboard');
  }, [mounted, user, isProvider, router]);

  if (!mounted) return null;

  return (
    <AuthGuard>
      {isProvider && <Shell type={user.type ?? ''}>{children}</Shell>}
    </AuthGuard>
  );
}

function Shell({ type, children }: { type: string; children: React.ReactNode }) {
  const { data } = useQuery({ queryKey: ['/providers/me'], queryFn: async () => (await api.get<Me>('/providers/me')).data });

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar items={navFor(type)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={`${data?.name ?? 'پنل ارائه‌دهنده'} · ${typeLabels[type] ?? ''}`} />
        <main className="flex-1 overflow-x-auto p-4 md:p-6">
          {data && !data.isApproved && (
            <p role="status" className="mx-auto mb-4 max-w-3xl rounded-lg border border-warning p-3 text-sm">
              حساب شما در انتظار تأیید است. مجوز را در «پروفایل مرکز» بارگذاری و خدمات را کامل کنید؛ پس از تأیید در اپ نمایش داده می‌شوید.
            </p>
          )}
          {data && !data.isActive && (
            <p role="alert" className="mx-auto mb-4 max-w-3xl rounded-lg border border-danger p-3 text-sm">
              حساب شما غیرفعال شده و در اپ نمایش داده نمی‌شود. با پشتیبانی تماس بگیرید.
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
