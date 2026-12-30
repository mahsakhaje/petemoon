'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Conversation, QuestionThread } from '@/components/question-thread';

export default function Page() {
  const { data, isError } = useQuery({
    queryKey: ['/providers/me/conversations'],
    queryFn: async () => (await api.get<{ data: Conversation[] }>('/providers/me/conversations')).data.data,
    refetchInterval: 15_000,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">پرسش‌های کاربران از پزشکان شما</h1>
      <p className="text-sm text-neutral-500">
        پاسخ با نام پزشک در اپ نمایش داده می‌شود؛ فقط خود دامپزشک پاسخ بدهد. چت جای معاینه نیست و در موارد اورژانسی مراجعه‌ی فوری را توصیه کنید.
      </p>
      {isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
      {data?.length === 0 && <p className="text-sm text-neutral-500">هنوز پرسشی ثبت نشده است.</p>}
      {data?.map((c) => <QuestionThread key={c.id} conversation={c} basePath="/providers/me/conversations" />)}
    </div>
  );
}
