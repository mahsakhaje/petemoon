'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ProviderTable } from '@/components/tables/provider-table';
import { Pagination } from '@/components/ui/pagination';
import { useList } from '@/lib/use-list';
import type { Provider } from '@/lib/types';

export default function Page() {
  const { data, isPending, isError, page, setPage } = useList<Provider>('/admin/providers');
  const client = useQueryClient();
  const action = useMutation({
    mutationFn: ({ id, name }: { id: string; name: 'approve' | 'toggle' }) => api.patch(`/admin/providers/${id}/${name}`),
    onSuccess: () => client.invalidateQueries(),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">ارائه‌دهندگان</h1>
      {action.isError && <p className="text-danger">عملیات انجام نشد.</p>}
      {isError ? (
        <p className="text-danger">دریافت اطلاعات انجام نشد.</p>
      ) : (
        <ProviderTable providers={data?.data ?? []} loading={isPending}
          onApprove={(id) => action.mutate({ id, name: 'approve' })}
          onToggle={(id) => action.mutate({ id, name: 'toggle' })} />
      )}
      {data && <Pagination page={page} total={data.total} limit={data.limit} onPageChange={setPage} />}
    </div>
  );
}
