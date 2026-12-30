import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { withRatings } from '../lib/ratings';
import { AuthRequest } from '../middleware/auth.middleware';

// Empty form fields arrive as "" and are stored as null.
const optional = (max: number) =>
  z.string().trim().max(max).nullish().transform((v) => (v === '' ? null : v));
const imageUrl = z
  .union([z.literal(''), z.string().url().max(500)])
  .nullish()
  .transform((v) => (v === '' ? null : v));
const required = (max: number) => z.string().trim().min(2).max(max);

const articleSchema = z.object({
  title: required(150),
  category: required(40),
  summary: required(300),
  content: required(20000),
  imageUrl,
  isPublished: z.boolean().optional(),
});

const parkSchema = z.object({
  name: required(100),
  description: optional(2000),
  address: optional(300),
  contactPhone: optional(20),
  hours: optional(100),
  imageUrl,
  features: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  lat: z.number().min(-90).max(90).nullish(),
  lng: z.number().min(-180).max(180).nullish(),
});

const doctorSchema = z.object({
  providerId: z.string().uuid(),
  name: required(100),
  specialty: optional(100),
  isActive: z.boolean().optional(),
});

const publishedOnly = { isPublished: true };
const doctorInclude = { provider: { select: { id: true, name: true } } };
const visibleClinic = { isActive: true, provider: { isApproved: true, isActive: true } };

export const contentController = {
  async articles(_req: AuthRequest, res: Response): Promise<void> {
    res.json({ data: await prisma.article.findMany({ where: publishedOnly, orderBy: { createdAt: 'desc' } }) });
  },
  async article(req: AuthRequest, res: Response): Promise<void> {
    const item = await prisma.article.findFirst({ where: { id: req.params.id, ...publishedOnly } });
    if (!item) {
      res.status(404).json({ message: 'Article not found' });
      return;
    }
    // The web server reads articles to build pages; only a reader counts as a view.
    if (req.query.count === '0') {
      res.json(item);
      return;
    }
    await prisma.article.update({ where: { id: item.id }, data: { views: { increment: 1 } } });
    res.json({ ...item, views: item.views + 1 });
  },
  async parks(_req: AuthRequest, res: Response): Promise<void> {
    const parks = await prisma.park.findMany({ orderBy: { name: 'asc' } });
    res.json({ data: await withRatings('PARK', parks) });
  },
  async park(req: AuthRequest, res: Response): Promise<void> {
    const item = await prisma.park.findUnique({ where: { id: req.params.id } });
    if (!item) res.status(404).json({ message: 'Park not found' });
    else res.json((await withRatings('PARK', [item]))[0]);
  },
  async doctors(_req: AuthRequest, res: Response): Promise<void> {
    const doctors = await prisma.doctor.findMany({
      where: visibleClinic,
      include: doctorInclude,
      orderBy: { name: 'asc' },
    });
    res.json({ data: await withRatings('DOCTOR', doctors) });
  },
  async doctor(req: AuthRequest, res: Response): Promise<void> {
    const item = await prisma.doctor.findFirst({
      where: { id: req.params.id, ...visibleClinic },
      include: doctorInclude,
    });
    if (!item) res.status(404).json({ message: 'Doctor not found' });
    else res.json((await withRatings('DOCTOR', [item]))[0]);
  },

  // Admin
  async allArticles(_req: AuthRequest, res: Response): Promise<void> {
    res.json({ data: await prisma.article.findMany({ orderBy: { createdAt: 'desc' } }) });
  },
  async createArticle(req: AuthRequest, res: Response): Promise<void> {
    res.status(201).json(await prisma.article.create({ data: articleSchema.parse(req.body) as any }));
  },
  async updateArticle(req: AuthRequest, res: Response): Promise<void> {
    const data = articleSchema.partial().parse(req.body);
    res.json(await prisma.article.update({ where: { id: req.params.id }, data }));
  },
  async deleteArticle(req: AuthRequest, res: Response): Promise<void> {
    await prisma.article.delete({ where: { id: req.params.id } });
    res.status(204).end();
  },
  async createPark(req: AuthRequest, res: Response): Promise<void> {
    res.status(201).json(await prisma.park.create({ data: parkSchema.parse(req.body) as any }));
  },
  async updatePark(req: AuthRequest, res: Response): Promise<void> {
    const data = parkSchema.partial().parse(req.body);
    res.json(await prisma.park.update({ where: { id: req.params.id }, data }));
  },
  async deletePark(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    await prisma.park.delete({ where: { id } });
    await prisma.review.deleteMany({ where: { targetType: 'PARK', targetId: id } });
    res.status(204).end();
  },
  async createDoctor(req: AuthRequest, res: Response): Promise<void> {
    res.status(201).json(await prisma.doctor.create({ data: doctorSchema.parse(req.body) as any }));
  },
  async updateDoctor(req: AuthRequest, res: Response): Promise<void> {
    const data = doctorSchema.partial().parse(req.body);
    res.json(await prisma.doctor.update({ where: { id: req.params.id }, data }));
  },
  async deleteDoctor(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    await prisma.doctor.delete({ where: { id } });
    await prisma.review.deleteMany({ where: { targetType: 'DOCTOR', targetId: id } });
    res.status(204).end();
  },
};
