// Booking times are judged in Tehran time, whatever the server's own time zone is.
const format = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tehran', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
});

export const DAY = 86_400_000;

export function tehran(at: Date) {
  const p = Object.fromEntries(format.formatToParts(at).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, hour: Number(p.hour) + Number(p.minute) / 60 };
}

/** The dates of each night of a stay, matching how nights are priced. */
export function nightsOf(start: Date, end: Date): string[] {
  const nights = Math.ceil((end.getTime() - start.getTime()) / DAY);
  return Array.from({ length: Math.max(0, nights) }, (_, i) => tehran(new Date(start.getTime() + i * DAY)).date);
}

interface Schedule {
  is24h: boolean;
  opensAt: number | null;
  closesAt: number | null;
  closedWeekdays: number[];
  closedDates: string[];
}

export function isClosedDate(schedule: Schedule, date: string): boolean {
  return schedule.closedDates.includes(date) || schedule.closedWeekdays.includes(new Date(`${date}T00:00:00Z`).getUTCDay());
}

export function isOutsideHours({ is24h, opensAt, closesAt }: Schedule, at: Date): boolean {
  if (is24h || opensAt === null || closesAt === null || opensAt === closesAt) return false;
  const { hour } = tehran(at);
  // A closing hour before the opening hour means the place stays open past midnight.
  const open = closesAt > opensAt ? hour >= opensAt && hour < closesAt : hour >= opensAt || hour < closesAt;
  return !open;
}
