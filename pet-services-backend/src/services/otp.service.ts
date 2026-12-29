import { prisma } from '../lib/prisma';
import { smsService } from './sms.service';

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 5;

function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export const otpService = {
  async sendOtp(phone: string): Promise<void> {
    const code = generateOtpCode();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.otpCode.updateMany({
      where: { phone, used: false },
      data: { used: true },
    });

    await prisma.otpCode.create({
      data: { phone, code, expiresAt },
    });

    await smsService.sendOtp(phone, code);
  },

  async verifyOtp(phone: string, code: string): Promise<boolean> {
    const otp = await prisma.otpCode.findFirst({
      where: {
        phone,
        code,
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!otp) return false;

    await prisma.otpCode.update({
      where: { id: otp.id },
      data: { used: true },
    });

    return true;
  },
};
