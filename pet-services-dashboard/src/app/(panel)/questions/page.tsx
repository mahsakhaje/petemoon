'use client';

import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';

interface Conversation {
  id: string;
  user: { name: string; phone: string };
  doctor: { name: string };
  messages: { id: string; text: string; fromVet: boolean; createdAt: string }[];
}

export default function Page() {
  const { data, isError } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => (await api.get<{ data: Conversation[] }>('/admin/conversations')).data.data,
    refetchInterval: 15_000,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">پرسش‌های کاربران</h1>
      <p className="text-sm text-neutral-500">پاسخ با نام دامپزشک در اپ نمایش داده می‌شود؛ پاسخ پزشکی را فقط دامپزشک بنویسد.</p>
      {isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
      {data?.length === 0 && <p className="text-sm text-neutral-500">هنوز پرسشی ثبت نشده است.</p>}
      {data?.map((c) => <Thread key={c.id} conversation={c} />)}
    </div>
  );
}

function Thread({ conversation: c }: { conversation: Conversation }) {
  const [text, setText] = useState('');
  const client = useQueryClient();
  const reply = useMutation({
    mutationFn: () => api.post(`/admin/conversations/${c.id}/reply`, { text }),
    onSuccess: () => {
      setText('');
      client.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
  const waiting = !c.messages.at(-1)?.fromVet;

  return (
    <section className="space-y-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <h2 className="font-bold">
        {c.user.name} ← {c.doctor.name}
        {waiting && <span className="mr-2 text-xs text-warning">در انتظار پاسخ</span>}
      </h2>
      <p className="text-xs text-neutral-500">{c.user.phone}</p>
      {c.messages.map((m) => (
        <p key={m.id} className="whitespace-pre-line text-sm">
          <b>{m.fromVet ? 'پاسخ: ' : 'کاربر: '}</b>{m.text}
        </p>
      ))}
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); if (text.trim()) reply.mutate(); }} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="متن پاسخ" placeholder="پاسخ…"
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700" />
        <Button type="submit" disabled={reply.isPending || !text.trim()}>ارسال</Button>
      </form>
      {reply.isError && <p className="text-sm text-danger">ارسال نشد.</p>}
    </section>
  );
}
