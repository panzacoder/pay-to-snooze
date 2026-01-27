import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailySnoozeState, SnoozeRecord, PunishmentTier } from '../types';

interface SnoozeState {
  dailyState: DailySnoozeState;
  records: SnoozeRecord[];
  getSnoozeCount: () => number;
  incrementSnooze: (alarmId: string, amount: number, tier: PunishmentTier) => void;
  resetIfNewDay: () => void;
}

const getTodayString = () => new Date().toISOString().split('T')[0];

export const useSnoozeStore = create<SnoozeState>()(
  persist(
    (set, get) => ({
      dailyState: {
        date: getTodayString(),
        snoozeCount: 0,
      },
      records: [],
      getSnoozeCount: () => {
        const state = get();
        const today = getTodayString();
        if (state.dailyState.date !== today) {
          return 0;
        }
        return state.dailyState.snoozeCount;
      },
      incrementSnooze: (alarmId, amount, tier) => {
        const today = getTodayString();
        const record: SnoozeRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          alarmId,
          timestamp: new Date().toISOString(),
          amount,
          tier,
        };
        set((state) => ({
          dailyState: {
            date: today,
            snoozeCount: state.dailyState.date === today
              ? state.dailyState.snoozeCount + 1
              : 1,
          },
          records: [...state.records, record],
        }));
      },
      resetIfNewDay: () => {
        const today = getTodayString();
        set((state) => {
          if (state.dailyState.date !== today) {
            return {
              dailyState: { date: today, snoozeCount: 0 },
            };
          }
          return state;
        });
      },
    }),
    {
      name: 'snooze-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
