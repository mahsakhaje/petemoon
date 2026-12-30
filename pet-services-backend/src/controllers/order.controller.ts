import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { config } from '../lib/config';
import { priceNow } from '../lib/price';
import { AuthRequest } from '../middleware/auth.middleware';

const createOrderSchema = z.object({
  providerId: z.string().uuid(),
  items: z
    .array(
      z.object({
        serviceId: z.string().uuid(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  notes: z.string().optional(),
});

export const orderController = {
  async create(req: AuthRequest, res: Response): Promise<void> {
    if (!config.shopEnabled) {
      res.status(404).json({ message: 'Pet shops are not available yet' });
      return;
    }
    const { providerId, items, notes } = createOrderSchema.parse(req.body);

    const serviceIds = [...new Set(items.map((i) => i.serviceId))];
    const services = await prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        providerId,
        isActive: true,
        provider: { isApproved: true, isActive: true },
      },
    });

    if (services.length !== serviceIds.length) {
      res.status(400).json({ message: 'One or more services not found or inactive' });
      return;
    }

    const serviceMap = new Map(services.map((s) => [s.id, s]));
    const totalAmount = items.reduce((sum, item) => {
      const svc = serviceMap.get(item.serviceId)!;
      return sum + priceNow(svc) * item.quantity;
    }, 0);

    const order = await prisma.order.create({
      data: {
        userId: req.user!.id,
        providerId,
        totalAmount,
        notes,
        items: {
          create: items.map((item) => ({
            serviceId: item.serviceId,
            quantity: item.quantity,
            unitPrice: priceNow(serviceMap.get(item.serviceId)!),
          })),
        },
      },
      include: {
        items: { include: { service: true } },
        provider: { select: { id: true, name: true, type: true } },
        payment: true,
      },
    });

    res.status(201).json(order);
  },

  async myOrders(req: AuthRequest, res: Response): Promise<void> {
    const { status, page = '1', limit = '20' } = req.query;

    const where = {
      userId: req.user!.id,
      ...(status ? { status: status as any } : {}),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: { include: { service: true } },
          provider: { select: { id: true, name: true, type: true } },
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

  async getOne(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;

    const order = await prisma.order.findFirst({
      where: { id, userId: req.user!.id },
      include: {
        items: { include: { service: true } },
        provider: { select: { id: true, name: true, type: true, address: true } },
        payment: true,
      },
    });

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    res.json(order);
  },

  async cancel(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;

    const { count } = await prisma.order.updateMany({
      where: { id, userId: req.user!.id, status: 'PENDING' },
      data: { status: 'CANCELLED' },
    });

    if (count === 0) {
      res.status(404).json({ message: 'Order not found or cannot be cancelled' });
      return;
    }

    res.json(await prisma.order.findUnique({ where: { id } }));
  },
};
