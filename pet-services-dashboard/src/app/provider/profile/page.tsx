'use client';

import { ProfileForm } from '@/components/profile-form';

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <p className="text-sm text-neutral-500">
        تغییرها بلافاصله در اپ دیده می‌شوند. برای نمایش فاصله تا کاربر، مختصات را وارد کنید (در نقشه روی محل خود نگه دارید و دو عدد را کپی کنید).
      </p>
      <ProfileForm path="/providers/me" title="پروفایل مرکز" />
    </div>
  );
}
