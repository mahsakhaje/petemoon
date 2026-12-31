import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { DAY } from '../lib/schedule';
import { AuthRequest } from '../middleware/auth.middleware';

const questionSchema = z.object({
  title: z.string().trim().min(8).max(150),
  body: z.string().trim().min(10).max(2000),
  species: z.enum(['DOG', 'CAT', 'BIRD', 'OTHER']),
});
const answerSchema = z.object({ text: z.string().trim().min(2).max(2000) });

// Against flooding, per person and day.
const QUESTIONS_A_DAY = 5;
const ANSWERS_A_DAY = 30;
// This many different people reporting hides a post until an admin looks.
const HIDE_AFTER = 3;

const since = () => ({ gt: new Date(Date.now() - DAY) });
/** A member who never set a name has their phone there, which must not be shown. */
const nameOf = (user: { name: string | null; phone: string } | null) =>
  user?.name && user.name !== user.phone ? user.name : 'کاربر پت‌مون';

const answerInclude = {
  user: { select: { name: true, phone: true } },
  provider: { select: { id: true, name: true } },
} as const;

type AnswerRow = {
  id: string;
  userId: string | null;
  doctorName: string | null;
  text: string;
  isHidden: boolean;
  createdAt: Date;
  user: { name: string | null; phone: string } | null;
  provider: { id: string; name: string } | null;
};

const shownAnswer = (a: AnswerRow) => ({
  id: a.id,
  text: a.text,
  createdAt: a.createdAt,
  isHidden: a.isHidden,
  expert: !!a.provider,
  author: a.provider ? a.doctorName : nameOf(a.user),
  clinic: a.provider,
});

async function list(where: object, take: number) {
  const data = await prisma.question.findMany({
    where,
    include: {
      user: { select: { name: true, phone: true } },
      answers: { where: { isHidden: false }, select: { providerId: true } },
    },
    orderBy: { createdAt: 'desc' },
    take,
  });
  return data.map(({ user, userId: _userId, answers, ...q }) => ({
    ...q,
    author: nameOf(user),
    answerCount: answers.length,
    hasExpert: answers.some((a) => a.providerId),
  }));
}

export const forumController = {
  async list(req: AuthRequest, res: Response): Promise<void> {
    const species = typeof req.query.species === 'string' && req.query.species ? req.query.species : undefined;
    res.json({ data: await list({ isHidden: false, species }, 100) });
  },

  /** My questions, with how many answers each has. */
  async mine(req: AuthRequest, res: Response): Promise<void> {
    res.json({ data: await list({ userId: req.user!.id }, 100) });
  },

  async show(req: AuthRequest, res: Response): Promise<void> {
    const question = await prisma.question.findFirst({
      where: { id: req.params.id, isHidden: false },
      include: {
        user: { select: { name: true, phone: true } },
        answers: { where: { isHidden: false }, include: answerInclude, orderBy: { createdAt: 'asc' } },
      },
    });
    if (!question) {
      res.status(404).json({ message: 'Question not found' });
      return;
    }
    const { user, userId: _userId, answers, ...rest } = question;
    // Vets first.
    const shown = answers.map(shownAnswer).sort((a, b) => Number(b.expert) - Number(a.expert));
    res.json({ ...rest, author: nameOf(user), answers: shown });
  },

  async ask(req: AuthRequest, res: Response): Promise<void> {
    const data = questionSchema.parse(req.body);
    const userId = req.user!.id;
    if ((await prisma.question.count({ where: { userId, createdAt: since() } })) >= QUESTIONS_A_DAY) {
      res.status(429).json({ message: 'Too many questions today' });
      return;
    }
    const question = await prisma.question.create({ data: { ...(data as Required<typeof data>), userId } });
    res.status(201).json({ id: question.id });
  },

  async answer(req: AuthRequest, res: Response): Promise<void> {
    const { text } = answerSchema.parse(req.body);
    const userId = req.user!.id;
    if (!(await prisma.question.findFirst({ where: { id: req.params.id, isHidden: false } }))) {
      res.status(404).json({ message: 'Question not found' });
      return;
    }
    if ((await prisma.answer.count({ where: { userId, createdAt: since() } })) >= ANSWERS_A_DAY) {
      res.status(429).json({ message: 'Too many answers today' });
      return;
    }
    const answer = await prisma.answer.create({ data: { questionId: req.params.id, userId, text } });
    res.status(201).json({ id: answer.id });
  },

  /** A clinic answers in the name of one of its own vets. */
  async answerAsVet(req: AuthRequest, res: Response): Promise<void> {
    const { text, doctorId } = answerSchema.extend({ doctorId: z.string().uuid() }).parse(req.body);
    const providerId = req.user!.id;
    const doctor = await prisma.doctor.findFirst({
      where: { id: doctorId, providerId, isActive: true, provider: { isApproved: true, isActive: true } },
    });
    if (!doctor) {
      res.status(403).json({ message: 'Only a vet of an approved clinic can answer' });
      return;
    }
    if (!(await prisma.question.findFirst({ where: { id: req.params.id, isHidden: false } }))) {
      res.status(404).json({ message: 'Question not found' });
      return;
    }
    const answer = await prisma.answer.create({ data: { questionId: req.params.id, providerId, doctorName: doctor.name, text } });
    res.status(201).json({ id: answer.id });
  },

  async report(req: AuthRequest, res: Response): Promise<void> {
    const targetId = req.params.targetId;
    const [question, answer] = await Promise.all([
      prisma.question.findUnique({ where: { id: targetId }, select: { id: true } }),
      prisma.answer.findUnique({ where: { id: targetId }, select: { id: true } }),
    ]);
    if (!question && !answer) {
      res.status(404).json({ message: 'Not found' });
      return;
    }
    const userId = req.user!.id;
    await prisma.contentReport.upsert({ where: { userId_targetId: { userId, targetId } }, create: { userId, targetId }, update: {} });
    if ((await prisma.contentReport.count({ where: { targetId } })) >= HIDE_AFTER) {
      if (question) await prisma.question.update({ where: { id: targetId }, data: { isHidden: true } });
      else await prisma.answer.update({ where: { id: targetId }, data: { isHidden: true } });
    }
    res.status(204).end();
  },

  async adminList(_req: AuthRequest, res: Response): Promise<void> {
    const [questions, reports] = await Promise.all([
      prisma.question.findMany({
        include: { user: { select: { name: true, phone: true } }, answers: { include: answerInclude, orderBy: { createdAt: 'asc' } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.contentReport.groupBy({ by: ['targetId'], _count: { _all: true } }),
    ]);
    const count = new Map(reports.map((r) => [r.targetId, r._count._all]));
    res.json({
      data: questions.map(({ user, answers, ...q }) => ({
        ...q,
        author: nameOf(user),
        reports: count.get(q.id) ?? 0,
        answers: answers.map((a) => ({ ...shownAnswer(a), reports: count.get(a.id) ?? 0 })),
      })),
    });
  },

  async moderate(req: AuthRequest, res: Response): Promise<void> {
    const { isHidden } = z.object({ isHidden: z.boolean() }).parse(req.body);
    const id = req.params.targetId;
    const [q, a] = await Promise.all([
      prisma.question.updateMany({ where: { id }, data: { isHidden } }),
      prisma.answer.updateMany({ where: { id }, data: { isHidden } }),
    ]);
    // Once looked at and allowed, old reports no longer count.
    if (!isHidden) await prisma.contentReport.deleteMany({ where: { targetId: id } });
    res.status(q.count + a.count ? 204 : 404).end();
  },
};
