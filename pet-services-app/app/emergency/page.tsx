import { redirect } from 'next/navigation';

// اورژانس در نسخه‌ی اول غیرفعال است. برای برگرداندن، همین صفحه components/Emergency را نشان دهد
// و لینک آن به صفحه‌ی خانه و sitemap اضافه شود.
export default function Page() {
  redirect('/');
}
