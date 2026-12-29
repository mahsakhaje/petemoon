'use client';

import { ServiceTable } from '@/components/tables/service-table';
import { Pagination } from '@/components/ui/pagination';
import { useList } from '@/lib/use-list';
import type { Service } from '@/lib/types';

export default function Page() {
  const { data, isPending, isError, page, setPage } = useList<Service>('/services');

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">خدمات فعال</h1>
      {isError ? <p className="text-danger">دریافت اطلاعات انجام نشد.</p> : <ServiceTable services={data?.data ?? []} loading={isPending} />}
      {data && <Pagination page={page} total={data.total} limit={data.limit} onPageChange={setPage} />}
    </div>
  );
}
