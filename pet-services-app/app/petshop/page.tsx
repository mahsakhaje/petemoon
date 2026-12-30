import { redirect } from 'next/navigation';

// پت‌شاپ در نسخه‌ی اول غیرفعال است.
export default function Page() {
  redirect('/search');
  // redirect('/search?type=SHOP');
}
