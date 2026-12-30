'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function StatusTabs({ tabs, children }: { tabs: [string, string][]; children: (status?: string) => React.ReactNode }) {
  const [status, setStatus] = useState(tabs[0][0]);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {tabs.map(([value, label]) => (
          <Button key={value} size="sm" variant={value === status ? 'primary' : 'secondary'} aria-pressed={value === status}
            onClick={() => setStatus(value)}>
            {label}
          </Button>
        ))}
      </div>
      {children(status || undefined)}
    </>
  );
}
