import Explore from '@/components/Explore';
import type { Article } from '@/lib/api';
import { fetchPublic } from '@/lib/server';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('مقاله‌های مراقبت از حیوان خانگی', 'دانستنی‌های نگهداری، تغذیه و سلامت سگ، گربه و دیگر حیوانات خانگی.', '/explore');
export const revalidate = 60;

export default async function Page() {
  const articles = await fetchPublic<{ data: Article[] }>('/articles');
  return <Explore initial={articles ?? undefined} />;
}
