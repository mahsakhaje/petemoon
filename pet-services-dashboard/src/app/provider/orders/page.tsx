'use client';

import { OrderList } from '@/components/provider/order-list';
import { StatusTabs } from '@/components/provider/status-tabs';

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">سفارش‌ها</h1>
      <StatusTabs tabs={[['PENDING', 'جدید'], ['SHIPPED', 'ارسال شده'], ['DELIVERED', 'تحویل شده'], ['CANCELLED', 'لغو شده'], ['', 'همه']]}>
        {(status) => <OrderList status={status} empty="سفارشی در این بخش نیست." />}
      </StatusTabs>
    </div>
  );
}
