import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('جستجوی کلینیک، پانسیون، مربی و پارک', 'مراکز خدمات حیوانات خانگی را نزدیک خود پیدا کنید و آنلاین رزرو کنید.', '/search');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
