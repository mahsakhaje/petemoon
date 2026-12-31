import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { withRatings } from '../lib/ratings';
import { config } from '../lib/config';
import { slotsFor } from '../lib/slots';
import { AuthRequest } from '../middleware/auth.middleware';
import { providerSchema } from './manage.controller';

const listSchema = z.object({
  type: z.enum(['CLINIC', 'SHOP', 'TRAINER', 'BOARDING']).optional(),
  q: z.string().trim().max(100).optional(),
  service: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

const publicFields = {
  id: true,
  name: true,
  type: true,
  description: true,
  address: true,
  contactPhone: true,
  hours: true,
  imageUrl: true,
  features: true,
  lat: true,
  lng: true,
  opensAt: true,
  closesAt: true,
  is24h: true,
  closedWeekdays: true,
  closedDates: true,
  specialty: true,
  experienceYears: true,
  studentCount: true,
  createdAt: true,
};

export const providerController = {
  async list(req: AuthRequest, res: Response): Promise<void> {
    const { type, q, service, page, limit } = listSchema.parse(req.query);

    const where = {
      isApproved: true,
      isActive: true,
      ...(type ? { type } : {}),
      ...(config.shopEnabled ? {} : { NOT: { type: 'SHOP' as const } }),
      ...(q ? { name: { contains: q, mode: 'insensitive' as const } } : {}),
      ...(service
        ? {
            services: {
              some: { isActive: true, name: { contains: service, mode: 'insensitive' as const } },
            },
          }
        : {}),
    };

    const [providers, total] = await Promise.all([
      prisma.provider.findMany({
        where,
        select: { ...publicFields, services: { where: { isActive: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.provider.count({ where }),
    ]);

    res.json({ data: await withRatings('PROVIDER', providers), total, page, limit });
  },

  async getPublic(req: AuthRequest, res: Response): Promise<void> {
    const provider = await prisma.provider.findFirst({
      where: {
        id: req.params.id, isApproved: true, isActive: true,
        ...(config.shopEnabled ? {} : { NOT: { type: 'SHOP' as const } }),
      },
      select: { ...publicFields, services: { where: { isActive: true } }, doctors: { where: { isActive: true } } },
    });

    if (!provider) {
      res.status(404).json({ message: 'Provider not found' });
      return;
    }

    const [rated] = await withRatings('PROVIDER', [provider]);
    res.json({ ...rated, doctors: await withRatings('DOCTOR', provider.doctors) });
  },

  /** Appointment times of one service on one day, and which are still free. */
  async slots(req: AuthRequest, res: Response): Promise<void> {
    const { serviceId, date } = z
      .object({ serviceId: z.string().uuid(), date: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/) })
      .parse(req.query);
    const service = await prisma.service.findFirst({
      where: { id: serviceId, providerId: req.params.id, isActive: true, provider: { isApproved: true, isActive: true } },
      include: { provider: true },
    });
    if (!service) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }
    res.json({ data: await slotsFor(service, service.provider, date) });
  },

  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    const provider = await prisma.provider.findUnique({
      where: { id: req.user!.id },
      include: { services: { orderBy: { createdAt: 'asc' } } },
    });

    if (!provider) {
      res.status(404).json({ message: 'Provider not found' });
      return;
    }

    res.json(provider);
  },

  async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    const data = providerSchema.partial().parse(req.body);
    const provider = await prisma.provider.update({
      where: { id: req.user!.id },
      data,
    });
    res.json(provider);
  },

  async getBookings(req: AuthRequest, res: Response): Promise<void> {
    const { status, page = '1', limit = '20' } = req.query;

    const where = {
      providerId: req.user!.id,
      ...(status ? { status: status as any } : {}),
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, phone: true } },
          service: { select: { id: true, name: true, price: true } },
          payment: true,
          pet: { select: { id: true, name: true, species: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({ data: bookings, total, page: Number(page), limit: Number(limit) });
  },

  async getOrders(req: AuthRequest, res: Response): Promise<void> {
    const { status, page = '1', limit = '20' } = req.query;

    const where = {
      providerId: req.user!.id,
      ...(status ? { status: status as any } : {}),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, phone: true } },
          items: { include: { service: true } },
          payment: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ data: orders, total, page: Number(page), limit: Number(limit) });
  },
};
