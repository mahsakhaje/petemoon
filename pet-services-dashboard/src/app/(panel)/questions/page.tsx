'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ForumQuestion, speciesLabels } from '@/components/forum';

export default function Page() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['/admin/questions'],
    queryFn: async () => (await api.get<{ data: ForumQuestion[] }>('/admin/questions')).data.data,
    refetchInterval: 30_000,
  });

  async function moderate(id: string, isHidden: boolean) {
    await api.patch(`/admin/questions/${id}`, { isHidden });
    refetch();
  }

  const controls = (post: { id: string; isHidden: boolean; reports?: number }) => (
    <span className="flex items-center gap-3 text-xs">
      {!!post.reports && <span className="text-danger">{post.reports.toLocaleString('fa-IR')} گزارش</span>}
      {post.isHidden && <span className="text-danger">پنهان</span>}
      <button type="button" onClick={() => moderate(post.id, !post.isHidden)} className="text-accent-600">{post.isHidden ? 'نمایش' : 'پنهان کردن'}</button>
      {!!post.reports && !post.isHidden && <button type="button" onClick={() => moderate(post.id, false)} className="text-accent-600">مشکلی ندارد</button>}
    </span>
  );

  // Reported posts first.
  const reported = (q: ForumQuestion) => (q.reports ?? 0) + q.answers.reduce((n, a) => n + (a.reports ?? 0), 0);
  const sorted = [...(data ?? [])].sort((a, b) => reported(b) - reported(a));

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">پرسش و پاسخ کاربران</h1>
      <p className="text-sm text-neutral-500">موارد گزارش‌شده بالاتر می‌آیند. با سه گزارش، نوشته خودکار پنهان می‌شود.</p>
      {isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
      {data?.length === 0 && <p className="text-sm text-neutral-500">هنوز پرسشی ثبت نشده است.</p>}
      {sorted.map((q) => (
        <article key={q.id} className="rounded-xl border border-[var(--border)] p-4 space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <b>{q.title}</b>
            {controls(q)}
          </div>
          <p className="text-xs text-neutral-500">{speciesLabels[q.species]} · {q.author}</p>
          <p className="whitespace-pre-line">{q.body}</p>
          {q.answers.map((a) => (
            <div key={a.id} className="rounded-lg bg-[var(--surface-raised)] p-3">
              <div className="flex justify-between gap-3">
                <b>{a.expert ? `متخصص: ${a.author}` : a.author}</b>
                {controls(a)}
              </div>
              <p className="whitespace-pre-line">{a.text}</p>
            </div>
          ))}
        </article>
      ))}
    </div>
  );
}
