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
export function Sidebar() { const pathname = usePathname(); return <aside className="flex w-56 shrink-0 flex-col self-stretch border-l border-[var(--border)] bg-[var(--surface)]">
  <div className="flex h-14 items-center px-5 border-b border-[var(--border)]"><span className="font-bold text-[var(--accent)] text-lg">پت سرویس</span></div>
  <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Main navigation">{navItems.map(({href,label,icon}) => { const active=pathname===href||pathname.startsWith(href+'/'); return <Link key={href} href={href} className={cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors','focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',active?'bg-[var(--accent-subtle)] text-[var(--accent)] font-medium':'text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]')} aria-current={active?'page':undefined}><span aria-hidden>{icon}</span>{label}</Link>; })}</nav>
</aside>; }
