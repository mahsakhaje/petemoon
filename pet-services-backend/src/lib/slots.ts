import { BookingStatus } from '@prisma/client';
import { prisma } from './prisma';
import { DAY, isClosedDate, tehran } from './schedule';

// Appointment times follow the length of the service.
const DEFAULT_MINUTES = 30;
const MINUTE = 60_000;
const ACTIVE: BookingStatus[] = ['PENDING', 'CONFIRMED'];

interface Target {
  id: string;
  providerId: string;
  duration: number | null;
}
interface Hours {
  is24h: boolean;
  opensAt: number | null;
  closesAt: number | null;
  closedWeekdays: number[];
  closedDates: string[];
  capacity: number | null;
}
export interface Busy {
  start: number;
  end: number;
  serviceId: string;
  userId: string;
}

export const minutesOf = (service: { duration: number | null }) => service.duration || DEFAULT_MINUTES;

export async function busyBetween(providerId: string, from: Date, to: Date): Promise<Busy[]> {
  const bookings = await prisma.booking.findMany({
    // A day earlier, so that a long appointment running into the period is seen.
    where: { providerId, status: { in: ACTIVE }, scheduledAt: { gt: new Date(from.getTime() - DAY), lt: to } },
    select: { scheduledAt: true, serviceId: true, userId: true, service: { select: { duration: true } } },
  });
  return bookings.map((b) => ({
    start: b.scheduledAt.getTime(),
    end: b.scheduledAt.getTime() + minutesOf(b.service) * MINUTE,
    serviceId: b.serviceId,
    userId: b.userId,
  }));
}

/**
 * With a set capacity, appointments of any service at the same time count towards it.
 * Without one, a service takes one booking at a time.
 */
export function isTaken(busy: Busy[], service: Target, capacity: number | null, start: number, userId?: string): boolean {
  const end = start + minutesOf(service) * MINUTE;
  const overlapping = busy.filter((b) => b.start < end && b.end > start);
  if (overlapping.some((b) => b.userId === userId && b.serviceId === service.id)) return true;
  return capacity ? overlapping.length >= capacity : overlapping.some((b) => b.serviceId === service.id);
}

export async function slotsFor(service: Target, hours: Hours, date: string) {
  if (isClosedDate(hours, date)) return [];
  const length = minutesOf(service);
  const open = hours.is24h ? 0 : hours.opensAt ?? 9;
  let close = hours.is24h ? 24 : hours.closesAt ?? 18;
  if (open === close) close = open + 24;
  // Past-midnight hours give two parts of the same date.
  const parts = close > open ? [[open, Math.min(close, 24)]] : [[0, close], [open, 24]];
  const midnight = new Date(`${date}T00:00:00+03:30`).getTime();
  const busy = await busyBetween(service.providerId, new Date(midnight), new Date(midnight + DAY));
  const slots: { time: string; at: string; free: boolean }[] = [];
  for (const [from, to] of parts) {
    for (let minute = from * 60; minute + length <= to * 60; minute += length) {
      const at = midnight + minute * MINUTE;
      if (at <= Date.now() || tehran(new Date(at)).date !== date) continue;
      const time = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
      slots.push({ time, at: new Date(at).toISOString(), free: !isTaken(busy, service, hours.capacity, at) });
    }
  }
  return slots;
}
