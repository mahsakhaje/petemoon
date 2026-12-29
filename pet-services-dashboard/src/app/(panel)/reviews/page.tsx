'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  isHidden: boolean;
  targetName: string;
  user: { phone: string };
}

export default function Page() {
  const client = useQueryClient();
  const { data, isError } = useQuery({
    queryKey: ['reviews'],
    queryFn: async () => (await api.get<{ data: Review[] }>('/admin/reviews')).data.data,
  });
  const moderate = useMutation({
    mutationFn: (r: Review) => api.patch(`/admin/reviews/${r.id}`, { isHidden: !r.isHidden }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['reviews'] }),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">نظرها</h1>
      {isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
      {data?.length === 0 && <p className="text-sm text-neutral-500">هنوز نظری ثبت نشده است.</p>}
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {data?.map((r) => (
          <li key={r.id} className="flex items-start justify-between gap-3 py-3">
            <div className={r.isHidden ? 'opacity-50' : ''}>
              <p className="font-medium">{r.targetName} <span className="text-warning">{'★'.repeat(r.rating)}</span></p>
              <p className="whitespace-pre-line text-sm">{r.comment}</p>
              <p className="text-xs text-neutral-500">{r.user.phone}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => moderate.mutate(r)}>
              {r.isHidden ? 'نمایش' : 'پنهان‌کردن'}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
