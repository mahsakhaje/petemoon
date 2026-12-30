'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
const navItems = [
  { href: '/dashboard', label: 'داشبورد', icon: '◉' },
  { href: '/providers', label: 'ارائه‌دهندگان', icon: '🏪' },
  { href: '/services', label: 'خدمات', icon: '🛠' },
  { href: '/bookings', label: 'رزروها', icon: '📅' },
  { href: '/orders', label: 'سفارش‌ها', icon: '🧾' },
  { href: '/articles', label: 'مقاله‌ها', icon: '📝' },
  { href: '/parks', label: 'پارک‌ها', icon: '🌳' },
  { href: '/doctors', label: 'پزشکان', icon: '🩺' },
  { href: '/questions', label: 'پرسش‌ها', icon: '💬' },
  { href: '/reviews', label: 'نظرها', icon: '★' },
  { href: '/analytics', label: 'آنالیتیکس', icon: '📊' },
];
export interface NavItem { href: string; label: string; icon: string }
export function Sidebar({ items = navItems }: { items?: NavItem[] }) { const pathname = usePathname(); return <aside className="flex shrink-0 flex-col self-stretch border-b border-[var(--border)] bg-[var(--surface)] md:w-56 md:border-b-0 md:border-l">
  <div className="hidden h-14 items-center px-5 border-b border-[var(--border)] md:flex"><span className="font-bold text-[var(--accent)] text-lg">پت سرویس</span></div>
  <nav className="flex gap-1 overflow-x-auto p-2 md:block md:flex-1 md:space-y-1 md:overflow-y-auto md:p-3" aria-label="Main navigation">{items.map(({href,label,icon}) => { const active=pathname===href||(href!=='/provider'&&pathname.startsWith(href+'/')); return <Link key={href} href={href} className={cn('flex shrink-0 items-center gap-2 md:gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors','focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',active?'bg-[var(--accent-subtle)] text-[var(--accent)] font-medium':'text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]')} aria-current={active?'page':undefined}><span aria-hidden>{icon}</span>{label}</Link>; })}</nav>
</aside>; }
