
import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { clsx } from 'clsx';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  trend?: string;
  className?: string;
}

export function StatCard({ icon: Icon, label, value, trend, className }: StatCardProps) {
  return (
    <Card className={clsx('p-5 flex items-center gap-4', className)}>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
        <Icon className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
        <p className="text-2xl font-bold">
          {typeof value === 'number' ? value.toLocaleString('fa-IR') : value}
        </p>
        {trend && <p className="text-xs text-neutral-400 mt-0.5">{trend}</p>}
      </div>
    </Card>
  );
}
