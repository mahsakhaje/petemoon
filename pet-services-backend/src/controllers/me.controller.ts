import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const petSchema = z.object({
  name: z.string().trim().min(1).max(40),
  species: z.enum(['DOG', 'CAT', 'BIRD', 'OTHER']),
  birthDate: z.string().datetime().nullish(),
  breed: z.string().trim().max(60).nullish(),
  sex: z.enum(['MALE', 'FEMALE']).nullish(),
});
const entrySchema = z.object({
  petId: z.string().uuid(),
  kind: z.enum(['VACCINE', 'DEWORM', 'CHECKUP', 'SURGERY', 'MEDICATION', 'ALLERGY', 'OTHER']),
  title: z.string().trim().min(2).max(100),
  date: z.string().datetime(),
  note: z.string().trim().max(1000).nullish(),
  nextDueAt: z.string().datetime().nullish(),
});
const reminderSchema = z.object({
  petId: z.string().uuid(),
  title: z.string().trim().min(2).max(100),
  dueAt: z.string().datetime(),
});
const weightSchema = z.object({ petId: z.string().uuid(), kg: z.number().positive().max(200), recordedAt: z.string().datetime().optional() });
const messageSchema = z.object({ text: z.string().trim().min(1).max(2000) });

const ownPet = (req: AuthRequest, petId: string) =>
  prisma.pet.findFirst({ where: { id: petId, userId: req.user!.id } });

const doctorSelect = { id: true, name: true, provider: { select: { name: true } } };

export const meController = {
  // Everything the profile and home screens need about the signed-in user.
  async overview(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const [user, pets, reminders, reviews, openBookings] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { name: true, phone: true, createdAt: true } }),
      prisma.pet.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
      prisma.reminder.findMany({
        where: { pet: { userId }, done: false },
        include: { pet: { select: { name: true } } },
        orderBy: { dueAt: 'asc' },
      }),
      prisma.review.count({ where: { userId } }),
      // Waiting for an answer, or confirmed and still ahead.
      prisma.booking.groupBy({
        by: ['status'],
        where: { userId, status: { in: ['PENDING', 'CONFIRMED'] }, scheduledAt: { gt: new Date() } },
        _count: { _all: true },
      }),
    ]);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    const count = (status: string) => openBookings.find((b) => b.status === status)?._count._all ?? 0;
    res.json({ user, pets, reminders, reviewCount: reviews, bookings: { pending: count('PENDING'), confirmed: count('CONFIRMED') } });
  },

  async addPet(req: AuthRequest, res: Response): Promise<void> {
    const data = petSchema.parse(req.body);
    res.status(201).json(await prisma.pet.create({ data: { ...data, userId: req.user!.id } }));
  },
  async removePet(req: AuthRequest, res: Response): Promise<void> {
    const { count } = await prisma.pet.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
    res.status(count ? 204 : 404).end();
  },

  async updatePet(req: AuthRequest, res: Response): Promise<void> {
    const data = petSchema.partial().parse(req.body);
    const { count } = await prisma.pet.updateMany({ where: { id: req.params.id, userId: req.user!.id }, data });
    res.status(count ? 204 : 404).end();
  },

  async entries(req: AuthRequest, res: Response): Promise<void> {
    res.json({ data: await prisma.healthEntry.findMany({ where: { pet: { userId: req.user!.id } }, orderBy: { date: 'desc' } }) });
  },
  async addEntry(req: AuthRequest, res: Response): Promise<void> {
    const data = entrySchema.parse(req.body);
    if (!(await ownPet(req, data.petId))) {
      res.status(404).json({ message: 'Pet not found' });
      return;
    }
    const entry = await prisma.healthEntry.create({ data: data as Required<typeof data> });
    // A next date in the future becomes a reminder.
    if (data.nextDueAt && new Date(data.nextDueAt) > new Date()) {
      await prisma.reminder.create({ data: { petId: data.petId, title: `نوبت بعدی: ${data.title}`.slice(0, 100), dueAt: data.nextDueAt } });
    }
    res.status(201).json(entry);
  },
  async removeEntry(req: AuthRequest, res: Response): Promise<void> {
    const { count } = await prisma.healthEntry.deleteMany({ where: { id: req.params.id, pet: { userId: req.user!.id } } });
    res.status(count ? 204 : 404).end();
  },

  async addReminder(req: AuthRequest, res: Response): Promise<void> {
    const data = reminderSchema.parse(req.body);
    if (!(await ownPet(req, data.petId))) {
      res.status(404).json({ message: 'Pet not found' });
      return;
    }
    res.status(201).json(await prisma.reminder.create({ data }));
  },
  async finishReminder(req: AuthRequest, res: Response): Promise<void> {
    const { count } = await prisma.reminder.updateMany({
      where: { id: req.params.id, pet: { userId: req.user!.id } },
      data: { done: true },
    });
    res.status(count ? 204 : 404).end();
  },

  async weights(req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.weightRecord.findMany({
      where: { pet: { userId: req.user!.id } },
      orderBy: { recordedAt: 'asc' },
    });
    res.json({ data });
  },
  async addWeight(req: AuthRequest, res: Response): Promise<void> {
    const data = weightSchema.parse(req.body);
    if (!(await ownPet(req, data.petId))) {
      res.status(404).json({ message: 'Pet not found' });
      return;
    }
    res.status(201).json(await prisma.weightRecord.create({ data }));
  },

  async reviews(req: AuthRequest, res: Response): Promise<void> {
    const reviews = await prisma.review.findMany({
      where: { userId: req.user!.id },
      orderBy: { updatedAt: 'desc' },
    });
    const where = { id: { in: reviews.map((r) => r.targetId) } };
    const [providers, doctors, parks] = await Promise.all([
      prisma.provider.findMany({ where, select: { id: true, name: true, type: true } }),
      prisma.doctor.findMany({ where, select: { id: true, name: true } }),
      prisma.park.findMany({ where, select: { id: true, name: true } }),
    ]);
    const targets = new Map<string, { name: string; type?: string }>(
      [...providers, ...doctors, ...parks].map((x) => [x.id, x])
    );
    res.json({
      data: reviews.map((r) => ({
        ...r,
        targetName: targets.get(r.targetId)?.name ?? '—',
        providerType: targets.get(r.targetId)?.type ?? null,
      })),
    });
  },

  async conversations(req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.conversation.findMany({
      where: { userId: req.user!.id },
      include: { doctor: { select: doctorSelect }, messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ data });
  },
  async messages(req: AuthRequest, res: Response): Promise<void> {
    const conversation = await prisma.conversation.findFirst({
      where: { userId: req.user!.id, doctorId: req.params.doctorId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    res.json({ data: conversation?.messages ?? [] });
  },
  async send(req: AuthRequest, res: Response): Promise<void> {
    const { text } = messageSchema.parse(req.body);
    const { doctorId } = req.params;
    const doctor = await prisma.doctor.findFirst({
      where: { id: doctorId, isActive: true, provider: { isApproved: true, isActive: true } },
    });
    if (!doctor) {
      res.status(404).json({ message: 'Doctor not found' });
      return;
    }
    const userId = req.user!.id;
    const conversation = await prisma.conversation.upsert({
      where: { userId_doctorId: { userId, doctorId } },
      create: { userId, doctorId },
      update: { updatedAt: new Date() },
    });
    res.status(201).json(await prisma.message.create({ data: { conversationId: conversation.id, text } }));
  },
};
