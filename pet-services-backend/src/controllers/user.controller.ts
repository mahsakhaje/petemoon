import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const updateSchema = z.object({ name: z.string().trim().min(2).max(100) });

const fields = { id: true, name: true, phone: true, createdAt: true };

export const userController = {
  async getMe(req: AuthRequest, res: Response): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: fields });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json(user);
  },

  async updateMe(req: AuthRequest, res: Response): Promise<void> {
    const data = updateSchema.parse(req.body);
    const user = await prisma.user.update({ where: { id: req.user!.id }, data, select: fields });
    res.json(user);
  },
};
