export interface Alarm {
  id: string;
  time: string; // HH:MM format
  label: string;
  enabled: boolean;
  daysOfWeek: number[]; // 0-6, Sunday-Saturday
  snoozePrice: number;
  priceEscalation: number; // multiplier for each snooze
}

export interface SnoozeRecord {
  id: string;
  alarmId: string;
  date: string;
  amount: number;
  snoozeCount: number;
}

export interface AppStats {
  totalSpent: number;
  totalSnoozes: number;
  currentStreak: number; // days without snoozing
  longestStreak: number;
  weeklySpending: number[];
}
