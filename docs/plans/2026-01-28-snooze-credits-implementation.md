# Snooze Credits Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the app from a punishment-based model to a credit-based consumable model for App Store compliance.

**Architecture:** Replace escalating per-snooze payments with a credit system. Users buy credit packs upfront, consume 1 credit per snooze. When out of credits, snooze is disabled with option to buy more. Add streak tracking for gamification.

**Tech Stack:** Expo SDK 54, React Native, Zustand (persisted stores), expo-iap, AlarmKit via expo-alarm-kit

---

## Task 1: Update Type Definitions

**Files:**
- Modify: `src/types/index.ts`

**Step 1: Replace type definitions**

Replace the entire file with new credit-based types:

```typescript
// Alarm type remains the same
export interface Alarm {
  id: string;
  time: string; // "HH:MM" format
  label: string;
  enabled: boolean;
  daysOfWeek: number[]; // 0-6 (Sun-Sat), empty = one-time
}

// Credit system types
export interface UserCredits {
  balance: number;
  earnedTotal: number;    // Lifetime earned from Perfect Weeks
  purchasedTotal: number; // Lifetime purchased
}

export interface StreakState {
  displayStreak: number;           // Consecutive wake-ups (pauses on off-days)
  perfectWeekProgress: number;     // 0-7, resets on miss or snooze
  perfectWeekStartDate: string | null; // ISO date of day 1
  lastSuccessDate: string | null;  // For tracking consecutive calendar days
}

export interface WakeEvent {
  id: string;
  alarmId: string;
  date: string;              // "YYYY-MM-DD"
  result: 'woke' | 'snoozed';
  snoozeCount: number;       // Times snoozed before waking
  creditsUsed: number;
}

export interface UserSettings {
  onboardingComplete: boolean;
}

// Credit Pack IAP Products
export const CREDIT_PACKS = {
  PACK_1: { id: 'credits_1', credits: 1, price: 0.99 },
  PACK_5: { id: 'credits_5', credits: 5, price: 4.99 },
  PACK_10: { id: 'credits_10', credits: 10, price: 8.99 },
  PACK_25: { id: 'credits_25', credits: 25, price: 19.99 },
} as const;

export type CreditPackId = typeof CREDIT_PACKS[keyof typeof CREDIT_PACKS]['id'];

export const FREE_STARTER_CREDITS = 7;
```

**Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "refactor: replace punishment types with credit system types"
```

---

## Task 2: Create Credits Store

**Files:**
- Create: `src/stores/creditsStore.ts`
- Modify: `src/stores/index.ts`

**Step 1: Create the credits store**

Create `src/stores/creditsStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserCredits, FREE_STARTER_CREDITS } from '../types';

interface CreditsState extends UserCredits {
  initialized: boolean;
  initializeCredits: () => void;
  useCredit: () => boolean;
  addCredits: (amount: number, purchased: boolean) => void;
  hasCredits: () => boolean;
}

export const useCreditsStore = create<CreditsState>()(
  persist(
    (set, get) => ({
      balance: 0,
      earnedTotal: 0,
      purchasedTotal: 0,
      initialized: false,

      initializeCredits: () => {
        const state = get();
        if (!state.initialized) {
          set({
            balance: FREE_STARTER_CREDITS,
            initialized: true,
          });
        }
      },

      useCredit: () => {
        const state = get();
        if (state.balance <= 0) return false;
        set({ balance: state.balance - 1 });
        return true;
      },

      addCredits: (amount: number, purchased: boolean) => {
        set((state) => ({
          balance: state.balance + amount,
          earnedTotal: purchased ? state.earnedTotal : state.earnedTotal + amount,
          purchasedTotal: purchased ? state.purchasedTotal + amount : state.purchasedTotal,
        }));
      },

      hasCredits: () => get().balance > 0,
    }),
    {
      name: 'credits-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

**Step 2: Update store exports**

Modify `src/stores/index.ts`:

```typescript
export { useAlarmsStore } from './alarmsStore';
export { useCreditsStore } from './creditsStore';
export { useStreakStore } from './streakStore';
export { useHistoryStore } from './historyStore';
export { useSettingsStore } from './settingsStore';
```

**Step 3: Commit**

```bash
git add src/stores/creditsStore.ts src/stores/index.ts
git commit -m "feat: add credits store for snooze credit balance"
```

---

## Task 3: Create Streak Store

**Files:**
- Create: `src/stores/streakStore.ts`

**Step 1: Create the streak store**

Create `src/stores/streakStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreakState } from '../types';

const getTodayString = () => new Date().toISOString().split('T')[0];

const isConsecutiveDay = (lastDate: string | null): boolean => {
  if (!lastDate) return true; // First day starts streak
  const last = new Date(lastDate);
  const today = new Date(getTodayString());
  const diffTime = today.getTime() - last.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays === 1;
};

const isToday = (date: string | null): boolean => {
  if (!date) return false;
  return date === getTodayString();
};

interface StreakActions {
  recordWakeUp: () => { earnedCredit: boolean };
  recordSnooze: () => void;
  getDisplayStreak: () => number;
  getPerfectWeekProgress: () => number;
}

export const useStreakStore = create<StreakState & StreakActions>()(
  persist(
    (set, get) => ({
      displayStreak: 0,
      perfectWeekProgress: 0,
      perfectWeekStartDate: null,
      lastSuccessDate: null,

      recordWakeUp: () => {
        const state = get();
        const today = getTodayString();

        // Already recorded today
        if (isToday(state.lastSuccessDate)) {
          return { earnedCredit: false };
        }

        // Display streak: increment if we had an alarm today (pauses on off-days)
        const newDisplayStreak = state.displayStreak + 1;

        // Perfect week: requires consecutive calendar days
        let newPerfectWeekProgress: number;
        let newPerfectWeekStartDate: string | null;
        let earnedCredit = false;

        if (isConsecutiveDay(state.lastSuccessDate)) {
          newPerfectWeekProgress = state.perfectWeekProgress + 1;
          newPerfectWeekStartDate = state.perfectWeekStartDate || today;

          if (newPerfectWeekProgress >= 7) {
            earnedCredit = true;
            newPerfectWeekProgress = 0;
            newPerfectWeekStartDate = null;
          }
        } else {
          // Gap in days, reset perfect week
          newPerfectWeekProgress = 1;
          newPerfectWeekStartDate = today;
        }

        set({
          displayStreak: newDisplayStreak,
          perfectWeekProgress: newPerfectWeekProgress,
          perfectWeekStartDate: newPerfectWeekStartDate,
          lastSuccessDate: today,
        });

        return { earnedCredit };
      },

      recordSnooze: () => {
        set({
          displayStreak: 0,
          perfectWeekProgress: 0,
          perfectWeekStartDate: null,
        });
      },

      getDisplayStreak: () => get().displayStreak,
      getPerfectWeekProgress: () => get().perfectWeekProgress,
    }),
    {
      name: 'streak-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

**Step 2: Commit**

```bash
git add src/stores/streakStore.ts
git commit -m "feat: add streak store for display streak and perfect week tracking"
```

---

## Task 4: Create History Store

**Files:**
- Create: `src/stores/historyStore.ts`

**Step 1: Create the history store**

Create `src/stores/historyStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WakeEvent } from '../types';

const getTodayString = () => new Date().toISOString().split('T')[0];

interface HistoryState {
  events: WakeEvent[];
  addEvent: (alarmId: string, result: 'woke' | 'snoozed', creditsUsed: number) => void;
  getEventsForMonth: (year: number, month: number) => WakeEvent[];
  getMonthlyStats: (year: number, month: number) => { wakeUps: number; snoozes: number };
  getTodayEvent: (alarmId: string) => WakeEvent | undefined;
  updateTodaySnoozeCount: (alarmId: string) => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      events: [],

      addEvent: (alarmId, result, creditsUsed) => {
        const today = getTodayString();
        const existing = get().events.find(
          (e) => e.alarmId === alarmId && e.date === today
        );

        if (existing) {
          // Update existing event
          set((state) => ({
            events: state.events.map((e) =>
              e.id === existing.id
                ? {
                    ...e,
                    result,
                    snoozeCount: result === 'snoozed' ? e.snoozeCount + 1 : e.snoozeCount,
                    creditsUsed: e.creditsUsed + creditsUsed,
                  }
                : e
            ),
          }));
        } else {
          // Create new event
          const event: WakeEvent = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            alarmId,
            date: today,
            result,
            snoozeCount: result === 'snoozed' ? 1 : 0,
            creditsUsed,
          };
          set((state) => ({ events: [...state.events, event] }));
        }
      },

      getEventsForMonth: (year, month) => {
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
        return get().events.filter((e) => e.date.startsWith(prefix));
      },

      getMonthlyStats: (year, month) => {
        const events = get().getEventsForMonth(year, month);
        // Count unique days, not individual events
        const wokeSet = new Set<string>();
        const snoozedSet = new Set<string>();

        events.forEach((e) => {
          if (e.result === 'woke') wokeSet.add(e.date);
          if (e.snoozeCount > 0) snoozedSet.add(e.date);
        });

        return {
          wakeUps: wokeSet.size,
          snoozes: snoozedSet.size,
        };
      },

      getTodayEvent: (alarmId) => {
        const today = getTodayString();
        return get().events.find((e) => e.alarmId === alarmId && e.date === today);
      },

      updateTodaySnoozeCount: (alarmId) => {
        const today = getTodayString();
        set((state) => ({
          events: state.events.map((e) =>
            e.alarmId === alarmId && e.date === today
              ? { ...e, snoozeCount: e.snoozeCount + 1 }
              : e
          ),
        }));
      },
    }),
    {
      name: 'history-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

**Step 2: Commit**

```bash
git add src/stores/historyStore.ts
git commit -m "feat: add history store for wake event tracking and calendar view"
```

---

## Task 5: Update Settings Store

**Files:**
- Modify: `src/stores/settingsStore.ts`

**Step 1: Simplify settings store**

Replace `src/stores/settingsStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings } from '../types';

interface SettingsState extends UserSettings {
  completeOnboarding: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      onboardingComplete: false,

      completeOnboarding: () => {
        set({ onboardingComplete: true });
      },
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

**Step 2: Commit**

```bash
git add src/stores/settingsStore.ts
git commit -m "refactor: simplify settings store, remove punishment tier"
```

---

## Task 6: Delete Old Snooze Store and Pricing Utils

**Files:**
- Delete: `src/stores/snoozeStore.ts`
- Delete: `src/utils/pricing.ts`

**Step 1: Delete old files**

```bash
rm src/stores/snoozeStore.ts
rm src/utils/pricing.ts
```

**Step 2: Update utils index if it exists**

Check if `src/utils/index.ts` exists and remove pricing export.

**Step 3: Commit**

```bash
git add -u
git commit -m "refactor: remove old snooze store and pricing utils"
```

---

## Task 7: Update IAP Service

**Files:**
- Modify: `src/services/iap.ts`

**Step 1: Update IAP service for credit packs**

Replace `src/services/iap.ts`:

```typescript
import * as ExpoIap from 'expo-iap';
import { CREDIT_PACKS, CreditPackId } from '../types';

const PRODUCT_IDS = Object.values(CREDIT_PACKS).map((p) => p.id);

export async function initializeIAP(): Promise<boolean> {
  try {
    await ExpoIap.setup();
    return true;
  } catch (error) {
    console.error('Failed to initialize IAP:', error);
    return false;
  }
}

export async function getProducts() {
  try {
    const products = await ExpoIap.getProducts(PRODUCT_IDS);
    return products;
  } catch (error) {
    console.error('Failed to get products:', error);
    return [];
  }
}

export async function purchaseCreditPack(packId: CreditPackId): Promise<boolean> {
  try {
    await ExpoIap.purchase({ sku: packId });
    return true;
  } catch (error) {
    console.error('Purchase failed:', error);
    return false;
  }
}

export function getCreditsForPack(packId: CreditPackId): number {
  const pack = Object.values(CREDIT_PACKS).find((p) => p.id === packId);
  return pack?.credits ?? 0;
}

export function getCreditPacks() {
  return Object.values(CREDIT_PACKS);
}
```

**Step 2: Commit**

```bash
git add src/services/iap.ts
git commit -m "refactor: update IAP service for credit packs"
```

---

## Task 8: Update usePurchases Hook

**Files:**
- Modify: `src/hooks/usePurchases.ts`

**Step 1: Update hook for credit packs**

Replace `src/hooks/usePurchases.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';
import * as ExpoIap from 'expo-iap';
import { initializeIAP, purchaseCreditPack, getCreditsForPack, getProducts } from '../services/iap';
import { useCreditsStore } from '../stores';
import { CreditPackId } from '../types';

export function usePurchases() {
  const [isReady, setIsReady] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [products, setProducts] = useState<ExpoIap.Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  const addCredits = useCreditsStore((s) => s.addCredits);

  useEffect(() => {
    const init = async () => {
      const success = await initializeIAP();
      if (success) {
        const prods = await getProducts();
        setProducts(prods);
      }
      setIsReady(success);
    };
    init();
  }, []);

  const purchase = useCallback(
    async (packId: CreditPackId): Promise<boolean> => {
      if (isPurchasing) return false;

      setIsPurchasing(true);
      setError(null);

      try {
        const success = await purchaseCreditPack(packId);
        if (success) {
          const credits = getCreditsForPack(packId);
          addCredits(credits, true);
          return true;
        }
        return false;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Purchase failed');
        return false;
      } finally {
        setIsPurchasing(false);
      }
    },
    [isPurchasing, addCredits]
  );

  return {
    isReady,
    isPurchasing,
    products,
    error,
    purchase,
  };
}
```

**Step 2: Commit**

```bash
git add src/hooks/usePurchases.ts
git commit -m "refactor: update usePurchases hook for credit packs"
```

---

## Task 9: Update Ringing Screen

**Files:**
- Modify: `app/ringing/[id].tsx`

**Step 1: Rewrite ringing screen for credit-based snooze**

Replace `app/ringing/[id].tsx`:

```typescript
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAlarmsStore, useCreditsStore, useStreakStore, useHistoryStore } from '../../src/stores';
import { HoldToWakeButton } from '../../src/components/HoldToWakeButton';
import { usePurchases } from '../../src/hooks';
import { scheduleSnooze } from '../../src/services/alarms';
import { CREDIT_PACKS } from '../../src/types';

export default function RingingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { alarms } = useAlarmsStore();
  const { balance, useCredit, hasCredits, addCredits } = useCreditsStore();
  const { recordSnooze, recordWakeUp } = useStreakStore();
  const { addEvent } = useHistoryStore();
  const { isPurchasing, purchase } = usePurchases();

  const alarm = alarms.find((a) => a.id === id);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  // Animations
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    pulse.start();

    const shake = Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
        Animated.delay(2000),
      ])
    );
    shake.start();

    const hapticInterval = setInterval(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 1000);

    return () => {
      pulse.stop();
      shake.stop();
      clearInterval(hapticInterval);
    };
  }, []);

  const handleSnooze = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (!hasCredits()) {
      setShowPurchaseModal(true);
      return;
    }

    const success = useCredit();
    if (success) {
      recordSnooze();
      addEvent(id!, 'snoozed', 1);
      await scheduleSnooze(id!, alarm?.label || 'Alarm');
      router.back();
    }
  };

  const handleBuyAndSnooze = async () => {
    const success = await purchase(CREDIT_PACKS.PACK_1.id);
    if (success) {
      setShowPurchaseModal(false);
      // Use the credit we just bought
      useCredit();
      recordSnooze();
      addEvent(id!, 'snoozed', 1);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await scheduleSnooze(id!, alarm?.label || 'Alarm');
      router.back();
    }
  };

  const handleDismiss = async () => {
    const { earnedCredit } = recordWakeUp();
    addEvent(id!, 'woke', 0);

    if (earnedCredit) {
      addCredits(1, false);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    router.back();
  };

  if (!alarm) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Alarm not found</Text>
      </View>
    );
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.Text
          style={[
            styles.time,
            { transform: [{ scale: pulseAnim }, { translateX: shakeAnim }] },
          ]}
        >
          {formatTime(alarm.time)}
        </Animated.Text>

        <Text style={styles.label}>{alarm.label || 'Alarm'}</Text>

        <View style={styles.creditBadge}>
          <Text style={styles.creditText}>
            {balance} credit{balance !== 1 ? 's' : ''} remaining
          </Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <Pressable style={styles.snoozeButton} onPress={handleSnooze}>
          <Text style={styles.snoozeButtonText}>Snooze</Text>
          <Text style={styles.creditCost}>(1 credit)</Text>
        </Pressable>

        <HoldToWakeButton onComplete={handleDismiss} />

        <Text style={styles.freeText}>Hold to wake up (free)</Text>
      </View>

      <Modal visible={showPurchaseModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Out of snoozes!</Text>
            <Text style={styles.modalSubtitle}>Buy 1 credit for $0.99?</Text>

            <Pressable
              style={[styles.modalButton, styles.buyButton]}
              onPress={handleBuyAndSnooze}
              disabled={isPurchasing}
            >
              <Text style={styles.buyButtonText}>
                {isPurchasing ? 'Processing...' : 'Buy & Snooze'}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.modalButton, styles.wakeButton]}
              onPress={() => {
                setShowPurchaseModal(false);
                handleDismiss();
              }}
            >
              <Text style={styles.wakeButtonText}>Just Wake Up</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  time: {
    fontSize: 80,
    fontWeight: '200',
    color: '#FFF',
    letterSpacing: -2,
  },
  label: {
    fontSize: 24,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 8,
    fontWeight: '300',
  },
  creditBadge: {
    marginTop: 24,
    backgroundColor: 'rgba(255,149,0,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  creditText: {
    color: '#FF9500',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 50 : 30,
  },
  snoozeButton: {
    backgroundColor: '#FF9500',
    borderRadius: 14,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#FF9500',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  snoozeButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
  creditCost: {
    color: '#000',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
    opacity: 0.7,
  },
  freeText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  errorText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#2a2a3e',
    borderRadius: 20,
    padding: 24,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    marginBottom: 24,
  },
  modalButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  buyButton: {
    backgroundColor: '#FF9500',
  },
  buyButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
  wakeButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  wakeButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '500',
  },
});
```

**Step 2: Commit**

```bash
git add app/ringing/[id].tsx
git commit -m "feat: rewrite ringing screen for credit-based snooze"
```

---

## Task 10: Update Tab Layout and Rename Tabs

**Files:**
- Modify: `app/(tabs)/_layout.tsx`
- Rename: `app/(tabs)/shame.tsx` → `app/(tabs)/streaks.tsx`
- Rename: `app/(tabs)/settings.tsx` → `app/(tabs)/credits.tsx`

**Step 1: Rename files**

```bash
mv app/\(tabs\)/shame.tsx app/\(tabs\)/streaks.tsx
mv app/\(tabs\)/settings.tsx app/\(tabs\)/credits.tsx
```

**Step 2: Update tab layout**

Replace `app/(tabs)/_layout.tsx`:

```typescript
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF9500',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: Platform.OS === 'ios' ? '#000' : '#121212',
          borderTopColor: '#333',
        },
        headerStyle: {
          backgroundColor: '#000',
        },
        headerTintColor: '#FFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Alarms',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'alarm' : 'alarm-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="streaks"
        options={{
          title: 'Streaks',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'flame' : 'flame-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="credits"
        options={{
          title: 'Credits',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'ticket' : 'ticket-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "refactor: rename tabs from shame/settings to streaks/credits"
```

---

## Task 11: Build Streaks Tab

**Files:**
- Modify: `app/(tabs)/streaks.tsx`

**Step 1: Create streaks screen**

Replace `app/(tabs)/streaks.tsx`:

```typescript
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useStreakStore, useHistoryStore } from '../../src/stores';

export default function StreaksScreen() {
  const { displayStreak, perfectWeekProgress } = useStreakStore();
  const { getMonthlyStats } = useHistoryStore();

  const now = new Date();
  const stats = getMonthlyStats(now.getFullYear(), now.getMonth());

  return (
    <ScrollView style={styles.container}>
      <View style={styles.streakCard}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <Text style={styles.streakNumber}>{displayStreak}</Text>
        <Text style={styles.streakLabel}>Day Streak</Text>
      </View>

      <View style={styles.perfectWeekCard}>
        <Text style={styles.sectionTitle}>Perfect Week</Text>
        <View style={styles.progressContainer}>
          {[...Array(7)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i < perfectWeekProgress && styles.progressDotFilled,
              ]}
            />
          ))}
        </View>
        <Text style={styles.progressText}>
          {perfectWeekProgress}/7 days → 1 free credit
        </Text>
      </View>

      <View style={styles.statsCard}>
        <Text style={styles.sectionTitle}>This Month</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.wakeUps}</Text>
            <Text style={styles.statLabel}>Wake-ups</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.snoozes}</Text>
            <Text style={styles.statLabel}>Snooze days</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  streakCard: {
    alignItems: 'center',
    paddingVertical: 40,
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
  },
  streakEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  streakNumber: {
    fontSize: 64,
    fontWeight: '700',
    color: '#FF9500',
  },
  streakLabel: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  perfectWeekCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 16,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#333',
  },
  progressDotFilled: {
    backgroundColor: '#34C759',
  },
  progressText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    textAlign: 'center',
  },
  statsCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 40,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
});
```

**Step 2: Commit**

```bash
git add app/\(tabs\)/streaks.tsx
git commit -m "feat: build streaks tab with display streak and perfect week progress"
```

---

## Task 12: Build Credits Tab

**Files:**
- Modify: `app/(tabs)/credits.tsx`

**Step 1: Create credits screen**

Replace `app/(tabs)/credits.tsx`:

```typescript
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useCreditsStore } from '../../src/stores';
import { usePurchases } from '../../src/hooks';
import { CREDIT_PACKS, CreditPackId } from '../../src/types';

export default function CreditsScreen() {
  const { balance, earnedTotal, purchasedTotal } = useCreditsStore();
  const { isPurchasing, purchase } = usePurchases();

  const handlePurchase = async (packId: CreditPackId) => {
    await purchase(packId);
  };

  const packs = Object.values(CREDIT_PACKS);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Current Balance</Text>
        <Text style={styles.balanceNumber}>{balance}</Text>
        <Text style={styles.balanceSubtext}>
          credit{balance !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{earnedTotal}</Text>
          <Text style={styles.statLabel}>Earned</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{purchasedTotal}</Text>
          <Text style={styles.statLabel}>Purchased</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Buy Credits</Text>

      {packs.map((pack) => (
        <Pressable
          key={pack.id}
          style={styles.packCard}
          onPress={() => handlePurchase(pack.id)}
          disabled={isPurchasing}
        >
          <View style={styles.packInfo}>
            <Text style={styles.packCredits}>
              {pack.credits} credit{pack.credits !== 1 ? 's' : ''}
            </Text>
            {pack.credits > 1 && (
              <Text style={styles.packSavings}>
                ${(pack.price / pack.credits).toFixed(2)}/credit
              </Text>
            )}
          </View>
          <View style={styles.packPriceContainer}>
            {isPurchasing ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.packPrice}>${pack.price.toFixed(2)}</Text>
            )}
          </View>
        </Pressable>
      ))}

      <Text style={styles.disclaimer}>
        Credits are used when you snooze an alarm. No credits? No snooze!
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  balanceCard: {
    alignItems: 'center',
    paddingVertical: 40,
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
  },
  balanceLabel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  balanceNumber: {
    fontSize: 72,
    fontWeight: '700',
    color: '#FF9500',
    marginVertical: 8,
  },
  balanceSubtext: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.7)',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    paddingVertical: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginHorizontal: 20,
    marginTop: 32,
    marginBottom: 16,
  },
  packCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
  },
  packInfo: {
    flex: 1,
  },
  packCredits: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
  },
  packSavings: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  packPriceContainer: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  packPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  disclaimer: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    marginHorizontal: 40,
    marginTop: 24,
    marginBottom: 40,
  },
});
```

**Step 2: Commit**

```bash
git add app/\(tabs\)/credits.tsx
git commit -m "feat: build credits tab with balance display and pack purchases"
```

---

## Task 13: Update Alarms Tab Header

**Files:**
- Modify: `app/(tabs)/index.tsx`

**Step 1: Add credit balance to header**

Read the current file and add credit balance display to the header. Add this import and component:

```typescript
// Add to imports
import { useCreditsStore } from '../../src/stores';

// Inside the component, add:
const { balance } = useCreditsStore();

// Add header right component showing balance (use Stack.Screen or headerRight option)
```

The exact implementation depends on current file structure. Add a credit badge showing current balance in the header.

**Step 2: Commit**

```bash
git add app/\(tabs\)/index.tsx
git commit -m "feat: add credit balance to alarms tab header"
```

---

## Task 14: Create Onboarding Flow

**Files:**
- Create: `app/onboarding.tsx`
- Modify: `app/_layout.tsx`

**Step 1: Create onboarding screen**

Create `app/onboarding.tsx`:

```typescript
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSettingsStore, useCreditsStore } from '../src/stores';
import { FREE_STARTER_CREDITS } from '../src/types';

const STEPS = [
  {
    title: 'Welcome to Snooze Credits',
    subtitle: 'The alarm app that makes snoozing a choice',
    emoji: '⏰',
  },
  {
    title: 'Snoozing costs credits',
    subtitle: 'No credits? No snooze.\nTime to wake up!',
    emoji: '🎫',
  },
  {
    title: 'Build streaks, earn credits',
    subtitle: 'Wake up 7 days in a row\nto earn a free credit',
    emoji: '🔥',
  },
  {
    title: `Here's ${FREE_STARTER_CREDITS} free credits`,
    subtitle: "That's a week of snoozes on us\n(if you only hit it once!)",
    emoji: '🎁',
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const { completeOnboarding } = useSettingsStore();
  const { initializeCredits } = useCreditsStore();

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      initializeCredits();
      completeOnboarding();
      router.replace('/(tabs)');
    }
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{current.emoji}</Text>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.subtitle}>{current.subtitle}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === step && styles.dotActive]}
            />
          ))}
        </View>

        <Pressable style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {isLast ? "Let's Go!" : 'Next'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#FF9500',
    width: 24,
  },
  button: {
    backgroundColor: '#FF9500',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
});
```

**Step 2: Update root layout to check onboarding**

Modify `app/_layout.tsx` to redirect to onboarding if not complete:

```typescript
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useSettingsStore } from '../src/stores';

export default function RootLayout() {
  const { onboardingComplete } = useSettingsStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const inOnboarding = segments[0] === 'onboarding';

    if (!onboardingComplete && !inOnboarding) {
      router.replace('/onboarding');
    } else if (onboardingComplete && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [onboardingComplete, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="alarm/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="alarm/new" options={{ presentation: 'modal' }} />
      <Stack.Screen name="ringing/[id]" options={{ presentation: 'fullScreenModal' }} />
    </Stack>
  );
}
```

**Step 3: Commit**

```bash
git add app/onboarding.tsx app/_layout.tsx
git commit -m "feat: add onboarding flow with free starter credits"
```

---

## Task 15: Final Cleanup and Type Check

**Step 1: Run TypeScript check**

```bash
bun run tsc --noEmit
```

Fix any type errors that appear.

**Step 2: Run the app**

```bash
bun ios
```

**Step 3: Final commit**

```bash
git add -A
git commit -m "chore: fix any remaining type errors and cleanup"
```

---

## Summary

After completing all tasks, you will have:

1. ✅ Credit-based snooze system (1 credit = 1 snooze)
2. ✅ 4 credit pack IAP products
3. ✅ 7 free starter credits for new users
4. ✅ Display streak (pauses on off-days)
5. ✅ Perfect Week mechanic (7 consecutive days = 1 free credit)
6. ✅ Streaks tab with progress visualization
7. ✅ Credits tab with balance and pack purchases
8. ✅ Updated ringing screen with credit-based flow
9. ✅ "Out of credits" purchase modal
10. ✅ Onboarding flow
11. ✅ Removed all punishment-based code
