import type { NavItem } from '@/components/layout/sidebar';

export interface Me {
  id: string;
  name: string;
  type: string;
  isApproved: boolean;
  isActive: boolean;
  capacity: number | null;
  closedWeekdays: number[];
  closedDates: string[];
}

export interface ProviderBooking {
  id: string;
  scheduledAt: string;
  endsAt: string | null;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  notes: string | null;
  totalAmount: string;
  user: { name: string; phone: string };
  service: { name: string };
  pet?: { name: string; species: string } | null;
}

export const typeLabels: Record<string, string> = {
  CLINIC: 'کلینیک',
  SHOP: 'پت‌شاپ',
  TRAINER: 'مربی',
  BOARDING: 'پانسیون',
};

export function navFor(type: string): NavItem[] {
  const clinic = type === 'CLINIC';
  const shop = type === 'SHOP';
  return [
    { href: '/provider', label: 'امروز', icon: '◉' },
    ...(shop
      ? [{ href: '/provider/orders', label: 'سفارش‌ها', icon: '🧾' }]
      : [
          { href: '/provider/bookings', label: 'رزروها', icon: '📅' },
          { href: '/provider/calendar', label: 'تقویم و ظرفیت', icon: '🗓' },
        ]),
    { href: '/provider/services', label: type === 'TRAINER' ? 'دوره‌ها و قیمت‌ها' : shop ? 'کالاها و قیمت‌ها' : 'خدمات و قیمت‌ها', icon: '🛠' },
    ...(clinic
      ? [
          { href: '/provider/doctors', label: 'پزشکان', icon: '🩺' },
          { href: '/provider/questions', label: 'پرسش‌ها', icon: '💬' },
        ]
      : []),
    { href: '/provider/profile', label: 'پروفایل مرکز', icon: '🏪' },
    { href: '/provider/analytics', label: 'آمار', icon: '📊' },
  ];
}

// A new account uses its phone number as its name.
export const ownerName = (user: { name: string; phone: string }) => (user.name === user.phone ? 'کاربر پت‌مون' : user.name);

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short' });

export const toman = (value: string | number) => `${Number(value).toLocaleString('fa-IR')} تومان`;
