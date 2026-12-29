import { clsx } from 'clsx';

interface StatusFilterProps {
  statuses: string[];
  value: string;
  onChange: (v: string) => void;
  labels: Record<string, string>;
}

export function StatusFilter({ statuses, value, onChange, labels }: StatusFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={clsx(
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
            value === s
              ? 'bg-accent-600 text-white'
              : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700 dark:hover:bg-neutral-700'
          )}
        >
          {labels[s] ?? s}
        </button>
      ))}
    </div>
  );
}
