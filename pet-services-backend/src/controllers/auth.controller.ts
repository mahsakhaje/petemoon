import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { otpService } from '../services/otp.service';
import { signToken } from '../lib/jwt';
import { config } from '../lib/config';

const phoneSchema = z.object({
  phone: z.string().regex(/^09[0-9]{9}$/, 'Invalid Iranian phone number'),
});

const verifySchema = z.object({
  phone: z.string(),
  code: z.string().length(6),
  role: z.enum(['user', 'provider']).default('user'),
  providerType: z.enum(['CLINIC', 'SHOP', 'TRAINER', 'BOARDING']).optional(),
  name: z.string().min(2).optional(),
});

export const authController = {
  async sendOtp(req: Request, res: Response): Promise<void> {
    const { phone } = phoneSchema.parse(req.body);
    if (await otpService.sendOtp(phone)) res.json({ message: 'OTP sent' });
    else res.status(429).json({ message: 'Too many codes requested, try again later' });
  },

  async verifyOtp(req: Request, res: Response): Promise<void> {
    const body = verifySchema.parse(req.body);
    const { phone, code, role, providerType, name } = body;
    if (providerType === 'SHOP' && !config.shopEnabled) {
      res.status(400).json({ message: 'Pet shops are not available yet' });
      return;
    }

    const isValid = await otpService.verifyOtp(phone, code);
    if (!isValid) {
      res.status(400).json({ message: 'Invalid or expired OTP' });
      return;
    }

    if (role === 'provider') {
      let provider = await prisma.provider.findUnique({ where: { phone } });

      if (!provider) {
        // Signing in needs no type; only a new account does.
        if (!providerType) {
          res.status(404).json({ message: 'This number is not registered as a provider' });
          return;
        }
        provider = await prisma.provider.create({
          data: { phone, name: name ?? phone, type: providerType },
        });
      }

      const token = signToken({
        id: provider.id,
        phone: provider.phone,
        role: 'provider',
        providerType: provider.type,
      });

      res.json({
        token,
        provider: {
          id: provider.id,
          name: provider.name,
          type: provider.type,
          isApproved: provider.isApproved,
        },
      });
      return;
    }

    let user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      user = await prisma.user.create({
        data: { phone, name: name ?? phone },
      });
    }

    const tokenPayload = user.isAdmin
      ? { id: user.id, phone: user.phone, role: 'admin' as const }
      : { id: user.id, phone: user.phone, role: 'user' as const };

    const token = signToken(tokenPayload);

    res.json({
      token,
      user: { id: user.id, name: user.name, phone: user.phone, isAdmin: user.isAdmin },
    });
  },
};
