import { ApiError } from './ApiError';

const MS_PER_DAY = 86_400_000;

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const addDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const daysBetween = (fromISO: string, toISO: string): number => {
  const from = Date.parse(`${fromISO}T00:00:00.000Z`);
  const to = Date.parse(`${toISO}T00:00:00.000Z`);
  return Math.round((to - from) / MS_PER_DAY);
};

export const daysFromToday = (isoDate: string): number => daysBetween(todayISO(), isoDate);

export const isPast = (isoDate: string): boolean => isoDate < todayISO();

/** Validates YYYY-MM and returns first/last day of that month. */
export const monthBounds = (month?: string): { month: string; start: string; end: string } => {
  const value = month ?? todayISO().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw ApiError.badRequest('Query parameter "month" must use the YYYY-MM format');
  }
  const [year, monthNumber] = value.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return { month: value, start: `${value}-01`, end: `${value}-${String(lastDay).padStart(2, '0')}` };
};

/** Returns the last N month keys (oldest first), including the current month. */
export const lastMonthKeys = (count: number): string[] => {
  const now = new Date();
  const keys: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    keys.push(d.toISOString().slice(0, 7));
  }
  return keys;
};

export const monthLabel = (monthKey: string): string => {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-US', {
    month: 'short',
    timeZone: 'UTC',
  });
};
