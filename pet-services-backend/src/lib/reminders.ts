import { prisma } from './prisma';
import { DAY, tehran } from './schedule';
import { notify, when } from './notify';

const HOUR = 3_600_000;

/** Texts people about tomorrow: confirmed appointments, and reminders for their pets. */
export async function runReminders(now = new Date()): Promise<void> {
  if (process.env.SMS_NOTIFICATIONS === 'off') return;
  // Nobody is texted at night.
  const { hour } = tehran(now);
  if (hour < 9 || hour >= 21) return;
  const link = (path: string) => (process.env.APP_URL ? `\n${process.env.APP_URL.replace(/\/$/, '')}${path}` : '');

  const bookings = await prisma.booking.findMany({
    where: {
      status: 'CONFIRMED',
      reminderSentAt: null,
      scheduledAt: { gt: new Date(now.getTime() + 2 * HOUR), lte: new Date(now.getTime() + DAY) },
      // Someone confirmed a moment ago has just had a text.
      OR: [{ confirmedAt: null }, { confirmedAt: { lt: new Date(now.getTime() - 3 * HOUR) } }],
    },
    include: { user: { select: { phone: true } }, provider: { select: { name: true } } },
    take: 200,
  });
  for (const b of bookings) {
    // Claimed first, so two servers cannot both send it.
    const { count } = await prisma.booking.updateMany({ where: { id: b.id, reminderSentAt: null }, data: { reminderSentAt: now } });
    if (count) notify(b.user.phone, `یادآوری: نوبت شما در ${b.provider.name}، ${when(b.scheduledAt)}.${link('/profile/bookings')}`);
  }

  const reminders = await prisma.reminder.findMany({
    // Those long past are left alone.
    where: { done: false, smsSentAt: null, dueAt: { gt: new Date(now.getTime() - DAY), lte: new Date(now.getTime() + DAY) } },
    include: { pet: { select: { name: true, user: { select: { phone: true } } } } },
    take: 200,
  });
  for (const r of reminders) {
    const { count } = await prisma.reminder.updateMany({ where: { id: r.id, smsSentAt: null }, data: { smsSentAt: now } });
    if (count) notify(r.pet.user.phone, `یادآور ${r.pet.name}: ${r.title}.${link('/search?type=CLINIC')}`);
  }
}

export function startReminders(): void {
  if (process.env.REMINDERS === 'off') return;
  const run = () => runReminders().catch((error) => console.error('Reminders failed', error));
  setInterval(run, 10 * 60_000);
  setTimeout(run, 30_000);
}
