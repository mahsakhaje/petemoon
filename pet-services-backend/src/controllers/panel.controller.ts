import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { DAY, nightsOf, tehran } from '../lib/schedule';
import { AuthRequest } from '../middleware/auth.middleware';
import { notifyOwner } from '../lib/notify';

// Everything here belongs to the signed-in provider; each query filters on req.user.id.

const doctorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  specialty: z.string().trim().max(100).nullish().transform((v) => (v === '' ? null : v)),
  isActive: z.boolean().optional(),
});

/** Which statuses a booking or order may move from, for each new status. */
const bookingMoves = {
  CONFIRMED: ['PENDING'],
  COMPLETED: ['CONFIRMED'],
  CANCELLED: ['PENDING', 'CONFIRMED'],
} as const;
const orderMoves = {
  SHIPPED: ['PENDING', 'PAID'],
  DELIVERED: ['SHIPPED'],
  CANCELLED: ['PENDING'],
} as const;

export function clinicOnly(req: AuthRequest, res: Response, next: NextFunction): void {
  if (req.user?.providerType !== 'CLINIC') res.status(403).json({ message: 'Only for clinics' });
  else next();
}

export const panelController = {
  async bookingStatus(req: AuthRequest, res: Response): Promise<void> {
    const { status } = z.object({ status: z.enum(['CONFIRMED', 'COMPLETED', 'CANCELLED']) }).parse(req.body);
    const { count } = await prisma.booking.updateMany({
      where: { id: req.params.id, providerId: req.user!.id, status: { in: [...bookingMoves[status]] } },
      data: { status, ...(status === 'CONFIRMED' ? { confirmedAt: new Date() } : {}) },
    });
    if (!count) {
      res.status(409).json({ message: 'This booking cannot be changed' });
      return;
    }
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { user: { select: { phone: true } }, provider: { select: { name: true } } },
    });
    if (booking) notifyOwner(booking, status);
    res.json({ status });
  },

  async orderStatus(req: AuthRequest, res: Response): Promise<void> {
    const { status } = z.object({ status: z.enum(['SHIPPED', 'DELIVERED', 'CANCELLED']) }).parse(req.body);
    const { count } = await prisma.order.updateMany({
      where: { id: req.params.id, providerId: req.user!.id, status: { in: [...orderMoves[status]] } },
      data: { status },
    });
    if (!count) res.status(409).json({ message: 'This order cannot be changed' });
    else res.json({ status });
  },

  // Each day of the window with the bookings that occupy it.
  async calendar(req: AuthRequest, res: Response): Promise<void> {
    const query = z
      .object({ from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), days: z.coerce.number().int().min(1).max(62).default(14) })
      .parse(req.query);
    const from = query.from ?? tehran(new Date()).date;
    const start = new Date(`${from}T00:00:00+03:30`);
    const end = new Date(start.getTime() + query.days * DAY);

    const bookings = await prisma.booking.findMany({
      where: {
        providerId: req.user!.id,
        status: { in: ['PENDING', 'CONFIRMED', 'COMPLETED'] },
        scheduledAt: { lt: end },
        OR: [{ scheduledAt: { gte: start } }, { endsAt: { gt: start } }],
      },
      include: { user: { select: { name: true, phone: true } }, service: { select: { name: true } } },
      orderBy: { scheduledAt: 'asc' },
    });
    const occupied = bookings.map((b) => ({
      booking: b,
      dates: b.endsAt ? nightsOf(b.scheduledAt, b.endsAt) : [tehran(b.scheduledAt).date],
    }));

    res.json({
      days: Array.from({ length: query.days }, (_, i) => {
        const date = tehran(new Date(start.getTime() + i * DAY + DAY / 2)).date;
        return { date, bookings: occupied.filter((o) => o.dates.includes(date)).map((o) => o.booking) };
      }),
    });
  },

  async doctors(req: AuthRequest, res: Response): Promise<void> {
    res.json({ data: await prisma.doctor.findMany({ where: { providerId: req.user!.id }, orderBy: { name: 'asc' } }) });
  },
  async addDoctor(req: AuthRequest, res: Response): Promise<void> {
    const data = doctorSchema.parse(req.body);
    res.status(201).json(
      await prisma.doctor.create({ data: { ...(data as { name: string }), providerId: req.user!.id } })
    );
  },
  // A provider can hide a doctor but not delete one, so chats and reviews are kept.
  async updateDoctor(req: AuthRequest, res: Response): Promise<void> {
    const data = doctorSchema.partial().parse(req.body);
    const { count } = await prisma.doctor.updateMany({ where: { id: req.params.id, providerId: req.user!.id }, data });
    if (!count) res.status(404).json({ message: 'Doctor not found' });
    else res.json({ id: req.params.id });
  },

  async conversations(req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.conversation.findMany({
      where: { doctor: { providerId: req.user!.id } },
      include: {
        user: { select: { name: true, phone: true } },
        doctor: { select: { name: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    // A question does not share the owner's phone number (new accounts use it as their name).
    res.json({
      data: data.map(({ user, ...c }) => ({
        ...c,
        user: { name: user.name && user.name !== user.phone ? user.name : 'کاربر پت‌مون' },
      })),
    });
  },
  async reply(req: AuthRequest, res: Response): Promise<void> {
    const { text } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(req.body);
    const { count } = await prisma.conversation.updateMany({
      where: { id: req.params.id, doctor: { providerId: req.user!.id } },
      data: { updatedAt: new Date() },
    });
    if (!count) {
      res.status(404).json({ message: 'Conversation not found' });
      return;
    }
    res.status(201).json(await prisma.message.create({ data: { conversationId: req.params.id, text, fromVet: true } }));
  },
};
