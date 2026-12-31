import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { DAY } from '../lib/schedule';
import { AuthRequest } from '../middleware/auth.middleware';

const recordSchema = z.object({
  kind: z.enum(['VACCINE', 'DEWORM', 'VISIT']),
  title: z.string().trim().min(2).max(100),
  note: z.string().trim().max(1000).optional().transform((v) => v || null),
  // When the next one is due; it becomes a reminder for the owner.
  nextInDays: z.number().int().min(1).max(1100).nullish(),
});

/** A booking of this clinic, for a pet the owner chose, that was accepted. */
const visit = (req: AuthRequest) =>
  prisma.booking.findFirst({
    where: { id: req.params.id, providerId: req.user!.id, status: { in: ['CONFIRMED', 'COMPLETED'] }, petId: { not: null } },
  });

export const recordController = {
  async add(req: AuthRequest, res: Response): Promise<void> {
    const { kind, title, note, nextInDays } = recordSchema.parse(req.body);
    const booking = await visit(req);
    if (!booking) {
      res.status(404).json({ message: 'No record can be added to this booking' });
      return;
    }
    const petId = booking.petId!;
    const nextDueAt = nextInDays ? new Date(Date.now() + nextInDays * DAY) : null;
    const record = await prisma.visitRecord.create({
      data: { petId, providerId: req.user!.id, bookingId: booking.id, kind, title, note, nextDueAt },
    });
    if (nextDueAt) await prisma.reminder.create({ data: { petId, title: `نوبت بعدی: ${title}`.slice(0, 100), dueAt: nextDueAt } });
    res.status(201).json(record);
  },

  /** What this clinic itself has noted about the pet of a booking. */
  async forBooking(req: AuthRequest, res: Response): Promise<void> {
    const booking = await visit(req);
    const data = booking
      ? await prisma.visitRecord.findMany({ where: { petId: booking.petId!, providerId: req.user!.id }, orderBy: { createdAt: 'desc' } })
      : [];
    res.json({ data });
  },

  /** Everything noted about the owner's pets. */
  async mine(req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.visitRecord.findMany({
      where: { pet: { userId: req.user!.id } },
      include: { provider: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ data });
  },
};
