import { Card } from './card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: { value: number; label: string };
  className?: string;
}

export function StatCard({ icon, label, value, trend, className }: StatCardProps) {
  const trendPositive = trend && trend.value >= 0;

  return (
    <Card className={cn('p-6', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-[var(--text-muted)]">{label}</span>
          <span className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                'text-xs font-medium',
                trendPositive ? 'text-[var(--success)]' : 'text-[var(--danger)]'
              )}
            >
              {trendPositive ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </span>
          )}
        </div>
        <div className="rounded-lg bg-[var(--accent-subtle)] p-3 text-[var(--accent)]">
          {icon}
        </div>
      </div>
    </Card>
  );
}
