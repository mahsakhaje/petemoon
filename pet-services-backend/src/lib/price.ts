import { tehran } from './schedule';

interface Priced {
  price: unknown; // Prisma Decimal
  discountPrice: unknown;
  discountUntil: string | null;
}

/** What the service costs when booked at the given moment. */
export function priceNow({ price, discountPrice, discountUntil }: Priced, at = new Date()): number {
  const full = Number(price);
  const reduced = discountPrice === null || discountPrice === undefined ? null : Number(discountPrice);
  if (reduced === null || reduced >= full || (discountUntil && tehran(at).date > discountUntil)) return full;
  return reduced;
}
