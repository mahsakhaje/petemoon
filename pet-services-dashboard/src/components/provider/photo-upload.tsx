'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';

const address = (url: string) => (url.startsWith('/api/') ? new URL(url, api.defaults.baseURL).href : url);

/** Phone pictures are large, so they are made smaller here before being sent. */
async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
}

export function PhotoUpload() {
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: ['/providers/me', 'photo'], queryFn: async () => (await api.get<{ imageUrl: string | null }>('/providers/me')).data });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      await client.invalidateQueries({ queryKey: ['/providers/me'] });
    } catch {
      setError('انجام نشد. یک عکس JPG یا PNG دیگر را امتحان کنید.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <h2 className="font-bold">عکس مرکز</h2>
      {data?.imageUrl ? (
        <img src={address(data.imageUrl)} alt="عکس مرکز" className="h-40 rounded-lg object-cover" />
      ) : (
        <p className="text-sm text-neutral-500">هنوز عکسی ندارید. مراکز عکس‌دار بیشتر انتخاب می‌شوند.</p>
      )}
      <div className="flex items-center gap-3">
        <label className="cursor-pointer rounded-lg bg-accent-600 px-3 py-2 text-sm text-white">
          {busy ? 'در حال ارسال…' : 'انتخاب عکس'}
          <input type="file" accept="image/jpeg,image/png" aria-label="انتخاب عکس" className="sr-only" disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) run(async () => api.post('/providers/me/photo', { data: await shrink(file) }));
            }} />
        </label>
        {data?.imageUrl && <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => api.delete('/providers/me/photo'))}>حذف عکس</Button>}
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </section>
  );
}
