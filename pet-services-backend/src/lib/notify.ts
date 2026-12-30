import { smsService } from '../services/sms.service';

const format = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
export const when = (date: Date) => format.format(date);

// A booking must not fail because a text message could not be sent.
export function notify(phone: string, message: string): void {
  if (process.env.SMS_NOTIFICATIONS === 'off' || !/^09\d{9}$/.test(phone)) return;
  smsService.send(phone, `پت‌مون: ${message}`).catch((error) => console.error('SMS failed', error));
}

/** Tells the owner what happened to a booking they made. */
export function notifyOwner(booking: { scheduledAt: Date; user: { phone: string }; provider: { name: string } }, status: string): void {
  const text = status === 'CONFIRMED' ? 'تأیید شد' : status === 'CANCELLED' ? 'لغو شد' : null;
  if (text) notify(booking.user.phone, `رزرو شما در ${booking.provider.name} برای ${when(booking.scheduledAt)} ${text}.`);
}
