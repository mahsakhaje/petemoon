import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const adminController = {
  async getStats(_req: AuthRequest, res: Response): Promise<void> {
    const [totalProviders, pendingProviders, totalUsers, totalBookings, totalOrders] =
      await Promise.all([
        prisma.provider.count(),
        prisma.provider.count({ where: { isApproved: false } }),
        prisma.user.count(),
        prisma.booking.count(),
        prisma.order.count(),
      ]);

    res.json({ totalProviders, pendingProviders, totalUsers, totalBookings, totalOrders });
  },

  async getProviders(req: AuthRequest, res: Response): Promise<void> {
    const { type, isApproved, page = '1', limit = '20' } = req.query;

    const where = {
      ...(type ? { type: type as any } : {}),
      ...(isApproved !== undefined ? { isApproved: isApproved === 'true' } : {}),
    };

    const [providers, total] = await Promise.all([
      prisma.provider.findMany({
        where,
        include: { _count: { select: { services: true, bookings: true, orders: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.provider.count({ where }),
    ]);

    res.json({ data: providers, total, page: Number(page), limit: Number(limit) });
  },

  async approveProvider(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    const provider = await prisma.provider.update({
      where: { id },
      data: { isApproved: true },
    });
    res.json(provider);
  },

  async toggleProvider(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;

    const existing = await prisma.provider.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Provider not found' });
      return;
    }

    const provider = await prisma.provider.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });
    res.json(provider);
  },

  async getBookings(req: AuthRequest, res: Response): Promise<void> {
    const { status, page = '1', limit = '20' } = req.query;
    const where = status ? { status: status as any } : {};

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, phone: true } },
          provider: { select: { id: true, name: true, type: true } },
          service: { select: { id: true, name: true, price: true } },
          payment: true,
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
    const where = status ? { status: status as any } : {};

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, phone: true } },
          provider: { select: { id: true, name: true, type: true } },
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
