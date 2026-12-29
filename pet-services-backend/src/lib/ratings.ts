import { ReviewTarget } from '@prisma/client';
import { prisma } from './prisma';

/** Adds the average rating and review count to each item. */
export async function withRatings<T extends { id: string }>(targetType: ReviewTarget, items: T[]) {
  const groups = await prisma.review.groupBy({
    by: ['targetId'],
    where: { targetType, targetId: { in: items.map((i) => i.id) }, isHidden: false },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const map = new Map(groups.map((g) => [g.targetId, g]));
  return items.map((item) => ({
    ...item,
    rating: map.get(item.id)?._avg.rating ?? null,
    reviewCount: map.get(item.id)?._count._all ?? 0,
  }));
}
