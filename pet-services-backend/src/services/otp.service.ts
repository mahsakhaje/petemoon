import { randomInt } from 'crypto';
import { prisma } from '../lib/prisma';
import { smsService } from './sms.service';

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 5;
const RESEND_SECONDS = Number(process.env.OTP_RESEND_SECONDS ?? 120);
const HOURLY_LIMIT = Number(process.env.OTP_HOURLY_LIMIT ?? 5);
const MAX_ATTEMPTS = 5;

/** `retryAfter` is the seconds to wait before another code; it is missing when the hourly limit is reached. */
type SendResult = { sent: boolean; retryAfter?: number };

export const otpService = {
  async sendOtp(phone: string, webDomain?: string): Promise<SendResult> {
    const recent = await prisma.otpCode.findMany({
      where: { phone, createdAt: { gt: new Date(Date.now() - 3_600_000) } },
      select: { createdAt: true, used: true },
      orderBy: { createdAt: 'desc' },
    });
    if (recent.length >= HOURLY_LIMIT) return { sent: false };
    // The wait applies while a code is still unused, so someone who has just signed in can ask again.
    const wait = recent[0] && !recent[0].used ? RESEND_SECONDS * 1000 - (Date.now() - recent[0].createdAt.getTime()) : 0;
    if (wait > 0) return { sent: false, retryAfter: Math.ceil(wait / 1000) };

    const code = randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await prisma.otpCode.updateMany({ where: { phone, used: false }, data: { used: true } });
    await prisma.otpCode.create({ data: { phone, code, expiresAt } });
    await smsService.sendOtp(phone, code, webDomain);
    return { sent: true, retryAfter: RESEND_SECONDS };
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
