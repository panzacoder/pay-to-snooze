export type PunishmentTier = 'easy' | 'medium' | 'hard';

export interface Alarm {
  id: string;
  time: string; // "HH:MM" format
  label: string;
  enabled: boolean;
  daysOfWeek: number[]; // 0-6 (Sun-Sat), empty = one-time
}

export interface DailySnoozeState {
  date: string; // "YYYY-MM-DD"
  snoozeCount: number;
}

export interface SnoozeRecord {
  id: string;
  alarmId: string;
  timestamp: string;
  amount: number; // 0 for free snoozes
  tier: PunishmentTier;
}

export interface UserSettings {
  punishmentTier: PunishmentTier;
  onboardingComplete: boolean;
}

export interface ShameStats {
  totalSpent: number;
  totalSnoozes: number;
  weeklySpending: { date: string; amount: number }[];
}

// IAP Product IDs
export const IAP_PRODUCTS = {
  SNOOZE_1: 'snooze_1',
  SNOOZE_2: 'snooze_2',
  SNOOZE_4: 'snooze_4',
  SNOOZE_8: 'snooze_8',
  SNOOZE_16: 'snooze_16',
  SNOOZE_32: 'snooze_32',
  SNOOZE_64: 'snooze_64',
  SNOOZE_128: 'snooze_128',
} as const;

export type IAPProductId = typeof IAP_PRODUCTS[keyof typeof IAP_PRODUCTS];
