// Dates are kept as YYYY-MM-DD (Gregorian, Tehran) and shown in the Persian calendar.
const DAY = 86_400_000;

/** Noon UTC, so that no time zone can move it to another day. */
const noon = (date: string) => new Date(`${date}T12:00:00Z`);

export const tehranToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());

export const addDays = (date: string, days: number) => new Date(noon(date).getTime() + days * DAY).toISOString().slice(0, 10);

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'UTC', ...options });
  return (date: string) => formatter.format(noon(date));
};
export const longDate = format({ weekday: 'long', day: 'numeric', month: 'long' });
export const monthName = format({ month: 'long', year: 'numeric' });
export const dayNumber = format({ day: 'numeric' });

const monthFormat = new Intl.DateTimeFormat('en-US-u-ca-persian', { timeZone: 'UTC', year: 'numeric', month: 'numeric' });
export const monthKey = (date: string) => monthFormat.format(noon(date));

/** The column of a day in a week that starts on Saturday. */
export const weekColumn = (date: string) => (noon(date).getUTCDay() + 1) % 7;
export const weekday = (date: string) => noon(date).getUTCDay();
