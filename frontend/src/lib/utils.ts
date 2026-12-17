export const cn = (...values: Array<string | false | null | undefined>): string =>
  values.filter(Boolean).join(' ');

export const todayISO = (): string => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const currentMonthKey = (): string => todayISO().slice(0, 7);

export const parseDate = (value: string): Date => new Date(`${value}T00:00:00`);

export const toISODate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDaysISO = (value: string, days: number): string => {
  const date = parseDate(value);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const formatDate = (
  value?: string | null,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
): string => {
  if (!value) return '—';
  return parseDate(value).toLocaleDateString('en-US', options);
};

export const formatDateShort = (value?: string | null): string =>
  formatDate(value, { day: 'numeric', month: 'short' });

export const relativeDays = (days: number): string => {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)} days overdue`;
};

export const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

export const formatNumber = (value: number): string =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);

const CATEGORY_ART: Record<string, { emoji: string; tint: string }> = {
  Cereal: { emoji: '🌽', tint: 'gold' },
  Legume: { emoji: '🫘', tint: 'clay' },
  'Leafy green': { emoji: '🥬', tint: 'leaf' },
  Vegetable: { emoji: '🍅', tint: 'tomato' },
  'Root & tuber': { emoji: '🥕', tint: 'gold' },
  Fruit: { emoji: '🍉', tint: 'berry' },
  Herb: { emoji: '🌿', tint: 'leaf' },
  Spice: { emoji: '🌶️', tint: 'tomato' },
  Oilseed: { emoji: '🌻', tint: 'gold' },
};

export const categoryArt = (category: string): { emoji: string; tint: string } =>
  CATEGORY_ART[category] ?? { emoji: '🌱', tint: 'leaf' };

export const greeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';

export const textOrNull = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

export const numberOrNull = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};
