import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { notify, when } from '../lib/notify';

const updateSchema = z.object({ name: z.string().trim().min(2).max(100) });

const fields = { id: true, name: true, phone: true, createdAt: true };

export const userController = {
  async getMe(req: AuthRequest, res: Response): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: fields });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json(user);
  },

  async updateMe(req: AuthRequest, res: Response): Promise<void> {
    const data = updateSchema.parse(req.body);
    const user = await prisma.user.update({ where: { id: req.user!.id }, data, select: fields });
    res.json(user);
  },

  // Bookings and orders are the provider's records too, so the account is emptied rather than removed.
  async deleteMe(req: AuthRequest, res: Response): Promise<void> {
    if (req.user!.role === 'admin') {
      res.status(403).json({ message: 'An admin account cannot be deleted here' });
      return;
    }
    const userId = req.user!.id;
    const [user, upcoming] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { phone: true } }),
      prisma.booking.findMany({
        where: { userId, status: { in: ['PENDING', 'CONFIRMED'] }, scheduledAt: { gt: new Date() } },
        include: { provider: { select: { phone: true } } },
      }),
    ]);

    await prisma.$transaction([
      prisma.booking.updateMany({ where: { userId, status: { in: ['PENDING', 'CONFIRMED'] } }, data: { status: 'CANCELLED' } }),
      prisma.order.updateMany({ where: { userId, status: 'PENDING' }, data: { status: 'CANCELLED' } }),
      prisma.booking.updateMany({ where: { userId }, data: { notes: null } }),
      prisma.order.updateMany({ where: { userId }, data: { notes: null } }),
      prisma.conversation.deleteMany({ where: { userId } }),
      prisma.review.deleteMany({ where: { userId } }),
      prisma.pet.deleteMany({ where: { userId } }),
      prisma.answer.deleteMany({ where: { userId } }),
      prisma.question.deleteMany({ where: { userId } }),
      prisma.contentReport.deleteMany({ where: { userId } }),
      prisma.otpCode.deleteMany({ where: { phone: user!.phone } }),
      prisma.user.update({ where: { id: userId }, data: { phone: `deleted:${userId}`, name: null, deletedAt: new Date() } }),
    ]);

    for (const booking of upcoming) notify(booking.provider.phone, `رزرو ${when(booking.scheduledAt)} توسط مشتری لغو شد.`);
    res.status(204).end();
  },
};
