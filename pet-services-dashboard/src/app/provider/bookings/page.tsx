'use client';

import { BookingList } from '@/components/provider/booking-list';
import { StatusTabs } from '@/components/provider/status-tabs';

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">رزروها</h1>
      <StatusTabs tabs={[['PENDING', 'در انتظار تأیید'], ['CONFIRMED', 'تأیید شده'], ['COMPLETED', 'انجام شده'], ['CANCELLED', 'لغو شده'], ['', 'همه']]}>
        {(status) => <BookingList status={status} empty="رزروی در این بخش نیست." />}
      </StatusTabs>
    </div>
  );
}
