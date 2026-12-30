import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { config } from '../lib/config';
import { AuthRequest } from '../middleware/auth.middleware';
import { badDiscount, discountError, serviceSchema } from './manage.controller';

export const serviceController = {
  async list(req: AuthRequest, res: Response): Promise<void> {
    const { type, page = '1', limit = '20' } = req.query;

    const providerFilter = {
      isApproved: true,
      isActive: true,
      ...(type ? { type: type as any } : {}),
      ...(config.shopEnabled ? {} : { NOT: { type: 'SHOP' as const } }),
    };

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where: { isActive: true, provider: providerFilter },
        include: {
          provider: { select: { id: true, name: true, type: true, address: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.service.count({ where: { isActive: true, provider: providerFilter } }),
    ]);

    res.json({ data: services, total, page: Number(page), limit: Number(limit) });
  },

  async getOne(req: AuthRequest, res: Response): Promise<void> {
    const service = await prisma.service.findFirst({
      where: { id: req.params.id, isActive: true, provider: { isApproved: true, isActive: true } },
      include: {
        provider: { select: { id: true, name: true, type: true, address: true } },
      },
    });

    if (!service) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }

    res.json(service);
  },

  async create(req: AuthRequest, res: Response): Promise<void> {
    const data = serviceSchema.parse(req.body);
    if (badDiscount(data.price, data.discountPrice)) {
      res.status(400).json(discountError);
      return;
    }
    const service = await prisma.service.create({
      data: { ...(data as { name: string; price: number }), providerId: req.user!.id },
    });
    res.status(201).json(service);
  },

  async update(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    const data = serviceSchema.partial().parse(req.body);

    const existing = await prisma.service.findFirst({
      where: { id, providerId: req.user!.id },
    });

    if (!existing) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }

    if (badDiscount(data.price ?? existing.price, data.discountPrice === undefined ? existing.discountPrice : data.discountPrice)) {
      res.status(400).json(discountError);
      return;
    }

    const service = await prisma.service.update({ where: { id }, data });
    res.json(service);
  },

  async remove(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;

    const existing = await prisma.service.findFirst({
      where: { id, providerId: req.user!.id },
    });

    if (!existing) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }

    await prisma.service.update({ where: { id }, data: { isActive: false } });
    res.json({ message: 'Service deactivated' });
  },
};
