export const eventLabels: Record<string, string> = {
  page_view: 'بازدید صفحه',
  call_click: 'کلیک تماس',
  route_click: 'کلیک مسیر',
  share_click: 'اشتراک‌گذاری',
  favorite_add: 'افزودن به علاقه‌مندی',
  booking_click: 'کلیک رزرو',
  chat_start: 'شروع گفت‌وگو',
};

export const statusLabels: Record<string, string> = {
  PENDING: 'در انتظار',
  CONFIRMED: 'تأیید شده',
  COMPLETED: 'انجام شده',
  CANCELLED: 'لغو شده',
  PAID: 'پرداخت شده',
  SHIPPED: 'ارسال شده',
  DELIVERED: 'تحویل شده',
};

export const fa = (n: number) => n.toLocaleString('fa-IR');

// Bars are scaled to the largest value in the same list.
export function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <h2 className="mb-3 font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-neutral-500">هنوز داده‌ای نیست.</p>}
      <ul className="space-y-2">
        {rows.map(([label, n]) => (
          <li key={label} className="text-sm">
            <div className="flex justify-between gap-2">
              <bdi>{label}</bdi>
              <span>{fa(n)}</span>
            </div>
            <div className="mt-1 h-2 rounded bg-neutral-200 dark:bg-neutral-800">
              <div className="h-2 rounded bg-accent-500" style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

