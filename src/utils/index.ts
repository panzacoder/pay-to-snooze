import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alarm, SnoozeRecord, AppStats } from '../types';

const ALARMS_KEY = '@pay_to_snooze_alarms';
const RECORDS_KEY = '@pay_to_snooze_records';
const STATS_KEY = '@pay_to_snooze_stats';

// Time formatting
export const formatTime = (hours: number, minutes: number): string => {
  const h = hours % 12 || 12;
  const m = minutes.toString().padStart(2, '0');
  const period = hours < 12 ? 'AM' : 'PM';
  return `${h}:${m} ${period}`;
};

export const parseTime = (timeStr: string): { hours: number; minutes: number } => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
};

export const getTimeUntilAlarm = (timeStr: string): number => {
  const now = new Date();
  const { hours, minutes } = parseTime(timeStr);
  
  const alarm = new Date();
  alarm.setHours(hours, minutes, 0, 0);
  
  if (alarm <= now) {
    alarm.setDate(alarm.getDate() + 1);
  }
  
  return alarm.getTime() - now.getTime();
};

// Storage functions
export const saveAlarms = async (alarms: Alarm[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
  } catch (e) {
    console.error('Failed to save alarms:', e);
  }
};

export const loadAlarms = async (): Promise<Alarm[]> => {
  try {
    const data = await AsyncStorage.getItem(ALARMS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load alarms:', e);
    return [];
  }
};

export const saveSnoozeRecord = async (record: SnoozeRecord): Promise<void> => {
  try {
    const existing = await loadSnoozeRecords();
    existing.push(record);
    await AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error('Failed to save snooze record:', e);
  }
};

export const loadSnoozeRecords = async (): Promise<SnoozeRecord[]> => {
  try {
    const data = await AsyncStorage.getItem(RECORDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load snooze records:', e);
    return [];
  }
};

export const getStats = async (): Promise<AppStats> => {
  const records = await loadSnoozeRecords();
  
  const totalSpent = records.reduce((sum, r) => sum + r.amount, 0);
  const totalSnoozes = records.reduce((sum, r) => sum + r.snoozeCount, 0);
  
  // Calculate weekly spending (last 7 days)
  const now = new Date();
  const weeklySpending = Array(7).fill(0);
  
  records.forEach(record => {
    const recordDate = new Date(record.date);
    const daysDiff = Math.floor((now.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysDiff < 7) {
      weeklySpending[6 - daysDiff] += record.amount;
    }
  });
  
  return {
    totalSpent,
    totalSnoozes,
    currentStreak: 0, // Would need more logic to calculate
    longestStreak: 0,
    weeklySpending,
  };
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

export const getDayName = (dayIndex: number): string => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[dayIndex];
};

export const getFullDayName = (dayIndex: number): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex];
};
