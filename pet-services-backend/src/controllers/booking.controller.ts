import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { notify, when } from '../lib/notify';
import { config } from '../lib/config';
import { priceNow } from '../lib/price';
import { busyBetween, isTaken, minutesOf } from '../lib/slots';
import { isClosedDate, isOutsideHours, nightsOf, tehran } from '../lib/schedule';

const createBookingSchema = z.object({
  serviceId: z.string().uuid(),
  scheduledAt: z
    .string()
    .datetime({ offset: true })
    .refine((value) => new Date(value).getTime() > Date.now(), 'Time must be in the future'),
  endsAt: z.string().datetime({ offset: true }).optional(),
  notes: z.string().max(500).optional(),
  petId: z.string().uuid().optional(),
});

export const bookingController = {
  async create(req: AuthRequest, res: Response): Promise<void> {
    const { serviceId, scheduledAt, endsAt, notes, petId } = createBookingSchema.parse(req.body);

    const service = await prisma.service.findFirst({
      where: { id: serviceId, isActive: true, provider: { isApproved: true, isActive: true } },
      include: {
        provider: {
          select: {
            type: true, phone: true, capacity: true, is24h: true, opensAt: true, closesAt: true,
            closedWeekdays: true, closedDates: true,
          },
        },
      },
    });

    // Every request texts the provider, so one person may not have many unanswered ones.
    const waiting = await prisma.booking.count({
      where: { userId: req.user!.id, status: 'PENDING', scheduledAt: { gt: new Date() } },
    });
    if (waiting >= 5) {
      res.status(429).json({ message: 'You have too many requests waiting for an answer' });
      return;
    }

    if (!service || (service.provider.type === 'SHOP' && !config.shopEnabled)) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }

    if (petId && !(await prisma.pet.findFirst({ where: { id: petId, userId: req.user!.id } }))) {
      res.status(404).json({ message: 'Pet not found' });
      return;
    }

    // A boarding stay is priced per night; other services are booked for one time slot.
    const boarding = service.provider.type === 'BOARDING';
    const nights = boarding && endsAt
      ? Math.ceil((new Date(endsAt).getTime() - new Date(scheduledAt).getTime()) / 86_400_000)
      : 0;
    if (boarding && !(nights >= 1 && nights <= 90)) {
      res.status(400).json({ message: 'Check-out must be after check-in' });
      return;
    }

    const start = new Date(scheduledAt);
    const end = boarding ? new Date(endsAt!) : null;
    const { provider } = service;

    // For a stay only drop-off and pick-up need the place to be open.
    const days = end ? [start, end] : [start];
    if (days.some((d) => isClosedDate(provider, tehran(d).date)) || (!end && isOutsideHours(provider, start))) {
      res.status(422).json({ message: 'The provider is closed at this time' });
      return;
    }

    const active = { in: ['PENDING' as const, 'CONFIRMED' as const] };
    let unavailable = false;
    if (end) {
      // A stay: the same person may not book the same arrival twice, and every night needs a free place.
      unavailable = !!(await prisma.booking.findFirst({ where: { serviceId, scheduledAt: start, status: active, userId: req.user!.id } }));
      if (!unavailable && provider.capacity) {
        const stays = await prisma.booking.findMany({
          where: { providerId: service.providerId, status: active, scheduledAt: { lt: end }, endsAt: { gt: start } },
          select: { scheduledAt: true, endsAt: true },
        });
        const used = stays.map((s) => nightsOf(s.scheduledAt, s.endsAt!));
        unavailable = nightsOf(start, end).some((night) => used.filter((n) => n.includes(night)).length >= provider.capacity!);
      }
    } else {
      const busy = await busyBetween(service.providerId, start, new Date(start.getTime() + minutesOf(service) * 60_000));
      unavailable = isTaken(busy, service, provider.capacity, start.getTime(), req.user!.id);
    }

    if (unavailable) {
      res.status(409).json({ message: 'This time is already booked' });
      return;
    }

    const booking = await prisma.booking.create({
      data: {
        userId: req.user!.id,
        providerId: service.providerId,
        serviceId,
        scheduledAt: start,
        notes,
        endsAt: end,
        petId,
        totalAmount: priceNow(service) * (boarding ? nights : 1),
      },
      include: {
        service: true,
        provider: { select: { id: true, name: true, address: true } },
      },
    });

    notify(provider.phone, `درخواست رزرو تازه برای ${when(start)}. برای تأیید وارد پنل شوید.`);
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
          pet: { select: { name: true } },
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

    // A confirmed booking can still be cancelled until it starts.
    const booking = await prisma.booking.findFirst({
      where: {
        id,
        userId: req.user!.id,
        OR: [{ status: 'PENDING' }, { status: 'CONFIRMED', scheduledAt: { gt: new Date() } }],
      },
      include: { provider: { select: { phone: true } } },
    });

    if (!booking) {
      res.status(404).json({ message: 'Booking not found or cannot be cancelled' });
      return;
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    notify(booking.provider.phone, `رزرو ${when(booking.scheduledAt)} توسط مشتری لغو شد.`);
    res.json(updated);
  },
};
