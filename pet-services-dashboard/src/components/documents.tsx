'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';

interface Doc {
  id: string;
  fileName: string;
  size: number;
}

// Files need the sign-in token, so they are fetched and then saved, not linked.
async function save(path: string, name: string) {
  const { data } = await api.get(path, { responseType: 'blob' });
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const base64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export function Documents({ listPath, filePath, canEdit }: { listPath: string; filePath: string; canEdit: boolean }) {
  const client = useQueryClient();
  const [problem, setProblem] = useState('');
  const { data, isError } = useQuery({
    queryKey: [listPath, 'documents'],
    queryFn: async () => (await api.get<{ data: Doc[] }>(listPath)).data.data,
  });
  const done = () => client.invalidateQueries({ queryKey: [listPath, 'documents'] });
  const upload = useMutation({
    mutationFn: async (file: File) => api.post(listPath, { fileName: file.name, data: await base64(file) }),
    onSuccess: done,
    onError: (e: any) => setProblem(
      e?.response?.status === 413 ? 'حجم فایل باید کمتر از ۳ مگابایت باشد.'
        : e?.response?.status === 409 ? 'بیشتر از ۵ فایل نمی‌شود.'
        : 'بارگذاری نشد. فقط PDF، JPG و PNG پذیرفته می‌شود.'),
  });
  const remove = useMutation({ mutationFn: (id: string) => api.delete(`${listPath}/${id}`), onSuccess: done });

  return (
    <section className="space-y-3 rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
      <h2 className="font-bold">مجوز و مدارک</h2>
      {isError && <p className="text-danger">دریافت مدارک انجام نشد.</p>}
      {data?.length === 0 && <p className="text-neutral-500">هنوز مدرکی بارگذاری نشده است.</p>}
      <ul className="space-y-2">
        {data?.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-2">
            <bdi className="min-w-0 truncate">{d.fileName}</bdi>
            <span className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => save(`${filePath}/${d.id}`, d.fileName).catch(() => setProblem('دریافت فایل انجام نشد.'))}>دریافت</Button>
              {canEdit && <Button size="sm" variant="ghost" onClick={() => window.confirm('حذف شود؟') && remove.mutate(d.id)}>حذف</Button>}
            </span>
          </li>
        ))}
      </ul>
      {canEdit && (
        <label className="block space-y-1">
          <span className="block">افزودن مجوز یا پروانه (PDF یا عکس، حداکثر ۳ مگابایت)</span>
          <input type="file" accept="application/pdf,image/jpeg,image/png" disabled={upload.isPending}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              setProblem('');
              if (file.size > 3 * 1024 * 1024) setProblem('حجم فایل باید کمتر از ۳ مگابایت باشد.');
              else upload.mutate(file);
            }} />
        </label>
      )}
      {problem && <p role="alert" className="text-danger">{problem}</p>}
    </section>
  );
}
