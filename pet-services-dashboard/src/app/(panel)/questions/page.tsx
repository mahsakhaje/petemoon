'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Conversation, QuestionThread } from '@/components/question-thread';

export default function Page() {
  const { data, isError } = useQuery({
    queryKey: ['/admin/conversations'],
    queryFn: async () => (await api.get<{ data: Conversation[] }>('/admin/conversations')).data.data,
    refetchInterval: 15_000,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">پرسش‌های کاربران</h1>
      <p className="text-sm text-neutral-500">پاسخ با نام دامپزشک در اپ نمایش داده می‌شود؛ پاسخ پزشکی را فقط دامپزشک بنویسد.</p>
      {isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
      {data?.length === 0 && <p className="text-sm text-neutral-500">هنوز پرسشی ثبت نشده است.</p>}
      {data?.map((c) => <QuestionThread key={c.id} conversation={c} basePath="/admin/conversations" />)}
    </div>
  );
}
