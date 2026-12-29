import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import api from './api';
import type { Paginated } from './types';

export function useList<T>(path: string, params: Record<string, unknown> = {}) {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: [path, params, page],
    queryFn: async () => (await api.get<Paginated<T>>(path, { params: { ...params, page, limit: 20 } })).data,
    placeholderData: keepPreviousData,
  });
  return { ...query, page, setPage };
}
