import { Service, toman } from '@/lib/api';
import { priceOf } from '@/lib/price';

export function DiscountBadge({ percent, className = '' }: { percent: number; className?: string }) {
  if (!percent) return null;
  return <span className={`rounded-full bg-coral-500 text-white px-2 py-0.5 text-xs font-bold whitespace-nowrap ${className}`}>{percent.toLocaleString('fa-IR')}٪ تخفیف</span>;
}

/** The price of a service, with the old one struck through while discounted. */
export default function Price({ service, className = 'text-brand-600', prefix = '' }: { service: Service; className?: string; prefix?: string }) {
  const { now, was, percent } = priceOf(service);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      <b className={className}>{prefix}{toman(now)}</b>
      {was !== null && (
        <>
          <s className="text-xs text-ink-faint" aria-label={`قیمت قبلی ${toman(was)}`}>{toman(was)}</s>
          <DiscountBadge percent={percent} />
        </>
      )}
    </span>
  );
}
