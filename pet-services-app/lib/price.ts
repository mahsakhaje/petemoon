import type { Service } from './api';

const tehranDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());

/** The price today; `was` and `percent` are set only while a discount runs. */
export function priceOf(service: Pick<Service, 'price' | 'discountPrice' | 'discountUntil'>) {
  const full = Number(service.price);
  const reduced = service.discountPrice === null || service.discountPrice === undefined ? null : Number(service.discountPrice);
  if (reduced === null || reduced >= full || (service.discountUntil && tehranDate() > service.discountUntil)) {
    return { now: full, was: null, percent: 0 };
  }
  return { now: reduced, was: full, percent: Math.max(1, Math.floor((1 - reduced / full) * 100)) };
}

export const bestDiscount = (services: Service[]) => Math.max(0, ...services.map((s) => priceOf(s).percent));
export const lowestPrice = (services: Service[]) => (services.length ? Math.min(...services.map((s) => priceOf(s).now)) : null);
