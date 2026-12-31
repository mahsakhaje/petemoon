import Emergency from '@/components/Emergency';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('اورژانس دامپزشکی: کلینیک‌های باز', 'نزدیک‌ترین کلینیک دامپزشکی که الان باز است، با تماس مستقیم.', '/emergency');

export default function Page() {
  return <Emergency />;
}
