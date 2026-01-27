import { SnoozeRecord, ShameStats } from '../types';

export function calculateStats(records: SnoozeRecord[]): ShameStats {
  const totalSpent = records.reduce((sum, r) => sum + r.amount, 0);
  const totalSnoozes = records.length;

  const now = new Date();
  const weeklySpending: { date: string; amount: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const dayTotal = records
      .filter((r) => r.timestamp.startsWith(dateStr))
      .reduce((sum, r) => sum + r.amount, 0);

    weeklySpending.push({ date: dateStr, amount: dayTotal });
  }

  return { totalSpent, totalSnoozes, weeklySpending };
}

export interface ShameLevel {
  name: string;
  emoji: string;
  minSpent: number;
  maxSpent: number;
}

export const SHAME_LEVELS: ShameLevel[] = [
  { name: 'Morning Champion', emoji: '🏆', minSpent: 0, maxSpent: 0 },
  { name: 'Occasional Sinner', emoji: '😇', minSpent: 1, maxSpent: 10 },
  { name: 'Committed Snoozer', emoji: '😬', minSpent: 11, maxSpent: 50 },
  { name: 'Sleep Addict', emoji: '😵', minSpent: 51, maxSpent: 100 },
  { name: 'Professional Sleeper', emoji: '🛌', minSpent: 101, maxSpent: 250 },
  { name: 'Lost Cause', emoji: '💀', minSpent: 251, maxSpent: Infinity },
];

export function getShameLevel(totalSpent: number): ShameLevel {
  return SHAME_LEVELS.find(
    (level) => totalSpent >= level.minSpent && totalSpent <= level.maxSpent
  ) ?? SHAME_LEVELS[0];
}

export function getNextShameLevel(totalSpent: number): ShameLevel | null {
  const currentIndex = SHAME_LEVELS.findIndex(
    (level) => totalSpent >= level.minSpent && totalSpent <= level.maxSpent
  );
  if (currentIndex === -1 || currentIndex === SHAME_LEVELS.length - 1) {
    return null;
  }
  return SHAME_LEVELS[currentIndex + 1];
}

export function getCouldHaveBought(amount: number): { emoji: string; item: string; count: number }[] {
  const items = [
    { emoji: '☕', item: 'lattes', price: 5 },
    { emoji: '🌯', item: 'burritos', price: 12 },
    { emoji: '📚', item: 'books', price: 15 },
    { emoji: '🎬', item: 'movie tickets', price: 15 },
    { emoji: '🍕', item: 'pizzas', price: 20 },
  ];

  return items
    .map((item) => ({ ...item, count: Math.floor(amount / item.price) }))
    .filter((item) => item.count > 0);
}
