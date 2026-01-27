import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PunishmentTier, UserSettings } from '../types';

interface SettingsState extends UserSettings {
  setPunishmentTier: (tier: PunishmentTier) => void;
  setOnboardingComplete: (complete: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      punishmentTier: 'medium',
      onboardingComplete: false,
      setPunishmentTier: (tier) => set({ punishmentTier: tier }),
      setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
