import { randomInt } from 'crypto';
import { prisma } from '../lib/prisma';
import { smsService } from './sms.service';

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 5;
const RESEND_SECONDS = Number(process.env.OTP_RESEND_SECONDS ?? 60);
const HOURLY_LIMIT = Number(process.env.OTP_HOURLY_LIMIT ?? 5);
const MAX_ATTEMPTS = 5;

export const otpService = {
  /** Returns false when this number has asked for too many codes. */
  async sendOtp(phone: string): Promise<boolean> {
    const recent = await prisma.otpCode.findMany({
      where: { phone, createdAt: { gt: new Date(Date.now() - 3_600_000) } },
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    if (recent.length >= HOURLY_LIMIT) return false;
    if (recent[0] && Date.now() - recent[0].createdAt.getTime() < RESEND_SECONDS * 1000) return false;

    const code = randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await prisma.otpCode.updateMany({ where: { phone, used: false }, data: { used: true } });
    await prisma.otpCode.create({ data: { phone, code, expiresAt } });
    await smsService.sendOtp(phone, code);
    return true;
  },

  // A code allows a few guesses only, so six digits cannot be tried one by one.
  async verifyOtp(phone: string, code: string): Promise<boolean> {
    const otp = await prisma.otpCode.findFirst({
      where: { phone, used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp) return false;

    const { count } = await prisma.otpCode.updateMany({
      where: { id: otp.id, used: false, attempts: { lt: MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (!count || otp.code !== code) return false;

    const used = await prisma.otpCode.updateMany({ where: { id: otp.id, used: false }, data: { used: true } });
    return used.count === 1;
  },
};
