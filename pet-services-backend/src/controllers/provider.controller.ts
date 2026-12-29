import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  address: z.string().optional(),
});

export const providerController = {
  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    const provider = await prisma.provider.findUnique({
      where: { id: req.user!.id },
      include: { services: { where: { isActive: true } } },
    });

    if (!provider) {
      res.status(404).json({ message: 'Provider not found' });
      return;
    }

    res.json(provider);
  },

  async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    const data = updateProfileSchema.parse(req.body);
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
        },
        orderBy: { scheduledAt: 'desc' },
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
