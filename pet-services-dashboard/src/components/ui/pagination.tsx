'use client';
import { Button } from './button';
interface PaginationProps { page: number; total: number; limit: number; onPageChange: (page: number) => void; }
export function Pagination({ page, total, limit, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit); if (totalPages <= 1) return null;
  const pages: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) for (let i=1;i<=totalPages;i++) pages.push(i);
  else { pages.push(1); if (page > 4) pages.push('ellipsis'); for (let i=Math.max(2,page-1);i<=Math.min(totalPages-1,page+1);i++) pages.push(i); if (page < totalPages-3) pages.push('ellipsis'); pages.push(totalPages); }
  return <div className="flex items-center gap-1" role="navigation" aria-label="Pagination">
    <Button variant="ghost" size="sm" onClick={() => onPageChange(page-1)} disabled={page<=1} aria-label="Previous page">‹</Button>
    {pages.map((p,i) => p === 'ellipsis' ? <span key={'ellipsis-'+i} className="px-2 text-[var(--text-muted)]" aria-hidden>…</span> : <Button key={p} variant={p===page?'primary':'ghost'} size="sm" onClick={() => onPageChange(p)} aria-current={p===page?'page':undefined} aria-label={'Page '+p}>{p}</Button>)}
    <Button variant="ghost" size="sm" onClick={() => onPageChange(page+1)} disabled={page>=totalPages} aria-label="Next page">›</Button>
  </div>;
}
