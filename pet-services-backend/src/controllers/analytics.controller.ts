import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const eventSchema = z.object({
  name: z.enum([
    'page_view',
    'call_click',
    'route_click',
    'share_click',
    'favorite_add',
    'booking_click',
    'chat_start',
  ]),
  sessionId: z.string().min(8).max(64),
  path: z.string().max(200).optional(),
  target: z.string().max(80).optional(),
});

const rangeSchema = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) });

function since(query: unknown) {
  const { days } = rangeSchema.parse(query);
  return { days, from: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
}

export const analyticsController = {
  async track(req: AuthRequest, res: Response): Promise<void> {
    await prisma.event.create({ data: eventSchema.parse(req.body) });
    res.status(204).end();
  },

  async admin(req: AuthRequest, res: Response): Promise<void> {
    const { days, from } = since(req.query);
    const where = { createdAt: { gte: from } };

    const [events, sessions, daily, pages, targets, newUsers, bookings, orders] = await Promise.all([
      prisma.event.groupBy({ by: ['name'], where, _count: { _all: true } }),
      prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(DISTINCT "sessionId")::int AS count FROM "Event" WHERE "createdAt" >= ${from}`,
      prisma.$queryRaw<{ day: string; views: number; visitors: number }[]>`
        SELECT to_char("createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Tehran', 'YYYY-MM-DD') AS day,
               COUNT(*) FILTER (WHERE name = 'page_view')::int AS views,
               COUNT(DISTINCT "sessionId")::int AS visitors
        FROM "Event" WHERE "createdAt" >= ${from}
        GROUP BY 1 ORDER BY 1`,
      prisma.event.groupBy({
        by: ['path'],
        where: { ...where, name: 'page_view' },
        _count: { path: true },
        orderBy: { _count: { path: 'desc' } },
        take: 10,
      }),
      prisma.event.groupBy({
        by: ['target'],
        where: { ...where, target: { not: null } },
        _count: { target: true },
        orderBy: { _count: { target: 'desc' } },
        take: 10,
      }),
      prisma.user.count({ where }),
      prisma.booking.groupBy({ by: ['status'], where, _count: { _all: true } }),
      prisma.order.groupBy({ by: ['status'], where, _count: { _all: true } }),
    ]);

    // The three questions of the pilot.
    const made = await prisma.booking.findMany({ where, select: { userId: true, status: true, createdAt: true, confirmedAt: true, scheduledAt: true } });
    const TWO_HOURS = 2 * 3_600_000;
    const answerable = made.filter((b) => b.confirmedAt || b.createdAt.getTime() < Date.now() - TWO_HOURS);
    const due = made.filter((b) => b.scheduledAt < new Date());
    const perUser = new Map<string, number>();
    for (const b of made) if (b.status !== 'CANCELLED') perUser.set(b.userId, (perUser.get(b.userId) ?? 0) + 1);
    const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : null);
    const pilot = {
      confirmedFast: percent(answerable.filter((b) => b.confirmedAt && b.confirmedAt.getTime() - b.createdAt.getTime() <= TWO_HOURS).length, answerable.length),
      completed: percent(due.filter((b) => b.status === 'COMPLETED').length, due.length),
      returning: percent([...perUser.values()].filter((n) => n > 1).length, perUser.size),
    };

    res.json({
      pilot,
      days,
      visitors: sessions[0]?.count ?? 0,
      newUsers,
      events: Object.fromEntries(events.map((e) => [e.name, e._count._all])),
      daily,
      topPages: pages.map((p) => ({ path: p.path, count: p._count.path })),
      topTargets: targets.map((t) => ({ target: t.target, count: t._count.target })),
      bookings: Object.fromEntries(bookings.map((b) => [b.status, b._count._all])),
      orders: Object.fromEntries(orders.map((o) => [o.status, o._count._all])),
    });
  },

  // Events are matched by the provider id, so the app must send real backend ids.
  async provider(req: AuthRequest, res: Response): Promise<void> {
    const { days, from } = since(req.query);
    const providerId = req.user!.id;
    const where = { providerId, createdAt: { gte: from } };

    const [events, bookings, orders] = await Promise.all([
      prisma.event.groupBy({
        by: ['name'],
        where: { target: { endsWith: `:${providerId}` }, createdAt: { gte: from } },
        _count: { _all: true },
      }),
      prisma.booking.groupBy({ by: ['status'], where, _count: { _all: true } }),
      prisma.order.groupBy({ by: ['status'], where, _count: { _all: true } }),
    ]);

    res.json({
      days,
      events: Object.fromEntries(events.map((e) => [e.name, e._count._all])),
      bookings: Object.fromEntries(bookings.map((b) => [b.status, b._count._all])),
      orders: Object.fromEntries(orders.map((o) => [o.status, o._count._all])),
    });
  },
};
