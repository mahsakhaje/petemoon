'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';

export function Header({ title = 'پنل مدیریت' }: { title?: string }) {
  const client = useQueryClient();
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();

  const handleLogout = () => {
    clearAuth();
    client.clear();
    router.push('/login');
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-6">
      <span className="text-sm text-[var(--text-muted)]">{title}</span>
      <div className="flex items-center gap-4">
        {user?.phone && (
          <span className="text-sm text-[var(--text-secondary)]">{user.phone}</span>
        )}
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          خروج
        </Button>
      </div>
    </header>
  );
}
