import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { notifyOwner } from '../lib/notify';

const text = (max: number) =>
  z.string().trim().max(max).nullish().transform((v) => (v === '' ? null : v));
const int = (min: number, max: number) => z.number().int().min(min).max(max).nullish();

export const providerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: text(2000),
  address: text(300),
  contactPhone: text(20),
  hours: text(100),
  // An address, or the path of an uploaded picture.
  imageUrl: z.union([z.literal(''), z.string().url().max(500), z.string().regex(/^\/api\/providers\/[\w-]+\/photo\?v=\d+$/)]).nullish().transform((v) => (v === '' ? null : v)),
  features: z.array(z.string().trim().min(1).max(60)).max(30),
  lat: z.number().min(-90).max(90).nullish(),
  lng: z.number().min(-180).max(180).nullish(),
  opensAt: int(0, 24),
  closesAt: int(0, 24),
  is24h: z.boolean(),
  specialty: text(100),
  experienceYears: int(0, 80),
  studentCount: int(0, 1000000),
  capacity: int(1, 1000),
  closedWeekdays: z.array(z.number().int().min(0).max(6)).max(7),
  closedDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(366),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: text(500),
  price: z.number().positive(),
  discountPrice: z.number().positive().nullish(),
  discountUntil: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).nullish().transform((v) => (v === '' ? null : v)),
  duration: int(1, 100000),
  sessions: int(1, 1000),
  isActive: z.boolean().optional(),
});

/** A discount must be below the price it reduces. */
export const badDiscount = (price: unknown, discountPrice: unknown) =>
  discountPrice !== null && discountPrice !== undefined && Number(discountPrice) >= Number(price);
export const discountError = { message: 'The discounted price must be lower than the price' };

export const manageController = {
  async provider(req: AuthRequest, res: Response): Promise<void> {
    const provider = await prisma.provider.findUnique({
      where: { id: req.params.id },
      include: { services: { orderBy: { createdAt: 'asc' } } },
    });
    if (!provider) res.status(404).json({ message: 'Provider not found' });
    else res.json(provider);
  },
  async updateProvider(req: AuthRequest, res: Response): Promise<void> {
    const data = providerSchema.partial().parse(req.body);
    res.json(await prisma.provider.update({ where: { id: req.params.id }, data }));
  },
  async addService(req: AuthRequest, res: Response): Promise<void> {
    const data = serviceSchema.parse(req.body);
    if (badDiscount(data.price, data.discountPrice)) {
      res.status(400).json(discountError);
      return;
    }
    res.status(201).json(
      await prisma.service.create({ data: { ...(data as { name: string; price: number }), providerId: req.params.id } })
    );
  },
  async updateService(req: AuthRequest, res: Response): Promise<void> {
    const data = serviceSchema.partial().parse(req.body);
    const current = await prisma.service.findUnique({ where: { id: req.params.id } });
    if (current && badDiscount(data.price ?? current.price, data.discountPrice === undefined ? current.discountPrice : data.discountPrice)) {
      res.status(400).json(discountError);
      return;
    }
    res.json(await prisma.service.update({ where: { id: req.params.id }, data }));
  },

  async bookingStatus(req: AuthRequest, res: Response): Promise<void> {
    const { status } = z.object({ status: z.enum(['CONFIRMED', 'COMPLETED', 'CANCELLED']) }).parse(req.body);
    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status, ...(status === 'CONFIRMED' ? { confirmedAt: new Date() } : {}) },
      include: { user: { select: { phone: true } }, provider: { select: { name: true } } },
    });
    notifyOwner(booking, status);
    res.json({ status });
  },

  async conversations(_req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.conversation.findMany({
      include: {
        user: { select: { name: true, phone: true } },
        doctor: { select: { name: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    res.json({ data });
  },
  async reply(req: AuthRequest, res: Response): Promise<void> {
    const { text: body } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(req.body);
    const conversationId = req.params.id;
    await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
    res.status(201).json(await prisma.message.create({ data: { conversationId, text: body, fromVet: true } }));
  },
};
