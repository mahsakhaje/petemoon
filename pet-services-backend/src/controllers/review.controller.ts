import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const target = z.object({
  targetType: z.enum(['PROVIDER', 'DOCTOR', 'PARK']),
  targetId: z.string().uuid(),
});

const reviewSchema = target.extend({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

async function targetExists({ targetType, targetId }: z.infer<typeof target>) {
  const visible = { isApproved: true, isActive: true };
  if (targetType === 'PARK') return !!(await prisma.park.findUnique({ where: { id: targetId } }));
  if (targetType === 'DOCTOR') {
    return !!(await prisma.doctor.findFirst({ where: { id: targetId, isActive: true, provider: visible } }));
  }
  return !!(await prisma.provider.findFirst({ where: { id: targetId, ...visible } }));
}

export const reviewController = {
  async list(req: AuthRequest, res: Response): Promise<void> {
    const where = { ...target.parse(req.query), isHidden: false };
    const [reviews, stats] = await Promise.all([
      prisma.review.findMany({
        where,
        include: { user: { select: { name: true, phone: true } } },
        orderBy: { updatedAt: 'desc' },
        take: 50,
      }),
      prisma.review.aggregate({ where, _avg: { rating: true }, _count: { _all: true } }),
    ]);

    res.json({
      average: stats._avg.rating,
      count: stats._count._all,
      data: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.updatedAt,
        // A new account uses the phone number as its name, which must stay private.
        author: r.user.name && r.user.name !== r.user.phone ? r.user.name : 'کاربر پت‌مون',
      })),
    });
  },

  async mine(req: AuthRequest, res: Response): Promise<void> {
    const review = await prisma.review.findFirst({
      where: { userId: req.user!.id, ...target.parse(req.query) },
    });
    res.json({ review });
  },

  // One review per user and target; sending again edits it. A hidden review stays hidden.
  async save(req: AuthRequest, res: Response): Promise<void> {
    const { targetType, targetId, rating, comment } = reviewSchema.parse(req.body);

    if (!(await targetExists({ targetType, targetId }))) {
      res.status(404).json({ message: 'Target not found' });
      return;
    }

    const userId = req.user!.id;
    const data = { rating, comment: comment || null };
    const review = await prisma.review.upsert({
      where: { userId_targetType_targetId: { userId, targetType, targetId } },
      create: { userId, targetType, targetId, ...data },
      update: data,
    });
    res.json(review);
  },

  async remove(req: AuthRequest, res: Response): Promise<void> {
    // A hidden review cannot be deleted and posted again to get around moderation.
    const { count } = await prisma.review.deleteMany({
      where: { id: req.params.id, userId: req.user!.id, isHidden: false },
    });
    res.status(count ? 204 : 404).end();
  },

  async adminList(_req: AuthRequest, res: Response): Promise<void> {
    const reviews = await prisma.review.findMany({
      include: { user: { select: { phone: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 200,
    });
    const ids = reviews.map((r) => r.targetId);
    const where = { id: { in: ids } };
    const select = { id: true, name: true };
    const [providers, doctors, parks] = await Promise.all([
      prisma.provider.findMany({ where, select }),
      prisma.doctor.findMany({ where, select }),
      prisma.park.findMany({ where, select }),
    ]);
    const names = new Map([...providers, ...doctors, ...parks].map((x) => [x.id, x.name]));
    res.json({ data: reviews.map((r) => ({ ...r, targetName: names.get(r.targetId) ?? '—' })) });
  },

  async moderate(req: AuthRequest, res: Response): Promise<void> {
    const { isHidden } = z.object({ isHidden: z.boolean() }).parse(req.body);
    res.json(await prisma.review.update({ where: { id: req.params.id }, data: { isHidden } }));
  },
};
