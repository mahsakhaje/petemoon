import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const createBookingSchema = z.object({
  serviceId: z.string().uuid(),
  scheduledAt: z
    .string()
    .datetime({ offset: true })
    .refine((value) => new Date(value).getTime() > Date.now(), 'Time must be in the future'),
  notes: z.string().optional(),
});

export const bookingController = {
  async create(req: AuthRequest, res: Response): Promise<void> {
    const { serviceId, scheduledAt, notes } = createBookingSchema.parse(req.body);

    const service = await prisma.service.findFirst({
      where: { id: serviceId, isActive: true, provider: { isApproved: true, isActive: true } },
    });

    if (!service) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }

    const taken = await prisma.booking.findFirst({
      where: {
        serviceId,
        scheduledAt: new Date(scheduledAt),
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    if (taken) {
      res.status(409).json({ message: 'This time is already booked' });
      return;
    }

    const booking = await prisma.booking.create({
      data: {
        userId: req.user!.id,
        providerId: service.providerId,
        serviceId,
        scheduledAt: new Date(scheduledAt),
        notes,
        totalAmount: service.price,
      },
      include: {
        service: true,
        provider: { select: { id: true, name: true, address: true } },
      },
    });

    res.status(201).json(booking);
  },

  async myBookings(req: AuthRequest, res: Response): Promise<void> {
    const { status, page = '1', limit = '20' } = req.query;

    const where = {
      userId: req.user!.id,
      ...(status ? { status: status as any } : {}),
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          service: true,
          provider: { select: { id: true, name: true, type: true, address: true } },
          payment: true,
        },
        orderBy: { scheduledAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({ data: bookings, total, page: Number(page), limit: Number(limit) });
  },

  async cancel(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;

    const booking = await prisma.booking.findFirst({
      where: { id, userId: req.user!.id, status: 'PENDING' },
    });

    if (!booking) {
      res.status(404).json({ message: 'Booking not found or cannot be cancelled' });
      return;
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    res.json(updated);
  },
};
