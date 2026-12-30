'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Home, MessagesSquare, User } from 'lucide-react';

const items = [
  { href: '/', label: 'خانه', Icon: Home },
  { href: '/explore', label: 'کاوش', Icon: Compass },
  { href: '/questions', label: 'پرسش‌ها', Icon: MessagesSquare },
  { href: '/profile', label: 'پروفایل', Icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  // Detail, chat, search and login screens have their own bottom area.
  const visible = pathname === '/' || /^\/(explore|profile|favorites)/.test(pathname) || pathname === '/questions';
  if (!visible) return null;

  return (
    <>
      <div className="h-20" />
      <nav className="fixed bottom-0 inset-x-0 z-30">
        <div className="max-w-md mx-auto bg-white border-t border-gray-100 flex h-[72px]">
          {items.map(({ href, label, Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                className={`flex-1 flex flex-col items-center justify-center gap-1 text-xs ${active ? 'text-brand-500 font-bold' : 'text-ink-faint'}`}>
                <Icon size={26} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
