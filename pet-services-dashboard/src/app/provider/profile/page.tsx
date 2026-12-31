'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { PhotoUpload } from '@/components/provider/photo-upload';
import { Documents } from '@/components/documents';
import { ProfileForm } from '@/components/profile-form';
import { Me } from '@/lib/provider';

export default function Page() {
  const { data } = useQuery({ queryKey: ['/providers/me'], queryFn: async () => (await api.get<Me>('/providers/me')).data });

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <p className="text-sm text-neutral-500">
        تغییرها بلافاصله در اپ دیده می‌شوند. برای نمایش فاصله تا کاربر، مختصات را وارد کنید (در نقشه روی محل خود نگه دارید و دو عدد را کپی کنید).
      </p>
      {data && <Documents listPath="/providers/me/documents" filePath="/providers/me/documents" canEdit={!data.isApproved} />}
      <PhotoUpload />
      <ProfileForm path="/providers/me" title="پروفایل مرکز" />
    </div>
  );
}
