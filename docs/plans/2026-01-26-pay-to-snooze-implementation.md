# Pay to Snooze Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild Pay to Snooze as a native iOS 26+ alarm app with real in-app purchases for snoozing.

**Architecture:** Expo Router with native tabs, @expo/ui SwiftUI components for iOS-native feel, AlarmKit for system-level alarms via Expo Modules, and expo-iap for consumable purchases. State managed via Zustand with AsyncStorage persistence.

**Tech Stack:** Expo SDK 55, Expo Router, @expo/ui (SwiftUI), AlarmKit (via Expo Module), expo-iap, Zustand, TypeScript

---

## Phase 1: Project Setup

### Task 1: Initialize Fresh Expo 55 Project

**Files:**
- Delete: All existing source files except `assets/`
- Create: `app.json` (new config)
- Create: `package.json` (fresh dependencies)
- Create: `tsconfig.json`

**Step 1: Remove existing source files**

```bash
rm -rf App.tsx index.ts src/
```

**Step 2: Update package.json with Expo 55 dependencies**

```json
{
  "name": "pay-to-snooze",
  "version": "2.0.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start --dev-client",
    "ios": "expo run:ios",
    "build:dev": "eas build --profile development --platform ios",
    "test": "jest"
  },
  "dependencies": {
    "expo": "~55.0.0",
    "expo-router": "~4.0.0",
    "@expo/ui": "^0.1.0",
    "expo-iap": "^1.0.0",
    "expo-haptics": "~14.0.0",
    "expo-av": "~15.0.0",
    "react": "19.1.0",
    "react-native": "0.81.5",
    "zustand": "^5.0.0",
    "@react-native-async-storage/async-storage": "2.1.0"
  },
  "devDependencies": {
    "@types/react": "~19.1.0",
    "typescript": "~5.9.2",
    "jest": "^29.0.0",
    "@testing-library/react-native": "^12.0.0"
  },
  "private": true
}
```

**Step 3: Update app.json for Expo 55 and dev client**

```json
{
  "expo": {
    "name": "Pay to Snooze",
    "slug": "pay-to-snooze",
    "version": "2.0.0",
    "scheme": "paytosnooze",
    "platforms": ["ios"],
    "ios": {
      "bundleIdentifier": "com.panzacoder.paytosnooze",
      "supportsTablet": false,
      "infoPlist": {
        "NSAlarmKitUsageDescription": "Pay to Snooze needs alarm access to wake you up and make you pay for snoozing."
      }
    },
    "plugins": [
      "expo-router",
      "@expo/ui",
      "expo-iap"
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

**Step 4: Install dependencies**

Run: `npm install`
Expected: Clean install with no errors

**Step 5: Commit**

```bash
git add -A
git commit -m "chore: reinitialize project with Expo 55"
```

---

### Task 2: Set Up Expo Router File Structure

**Files:**
- Create: `app/_layout.tsx`
- Create: `app/(tabs)/_layout.tsx`
- Create: `app/(tabs)/index.tsx`
- Create: `app/(tabs)/shame.tsx`
- Create: `app/(tabs)/settings.tsx`

**Step 1: Create root layout**

Create `app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="alarm/new"
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="alarm/[id]"
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="ringing/[id]"
        options={{
          presentation: 'fullScreenModal',
          gestureEnabled: false
        }}
      />
    </Stack>
  );
}
```

**Step 2: Create tabs layout with native tabs**

Create `app/(tabs)/_layout.tsx`:

```tsx
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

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
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Alarms',
          tabBarLabel: 'Alarms',
        }}
      />
      <Tabs.Screen
        name="shame"
        options={{
          title: 'Shame Report',
          tabBarLabel: 'Shame',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
        }}
      />
    </Tabs>
  );
}
```

**Step 3: Create placeholder tab screens**

Create `app/(tabs)/index.tsx`:

```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function AlarmsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Alarms</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 24,
  },
});
```

Create `app/(tabs)/shame.tsx`:

```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function ShameScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Shame Report</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 24,
  },
});
```

Create `app/(tabs)/settings.tsx`:

```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Settings</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 24,
  },
});
```

**Step 4: Run to verify tabs work**

Run: `npx expo start --dev-client`
Expected: App launches with 3 working tabs

**Step 5: Commit**

```bash
git add app/
git commit -m "feat: add Expo Router with 3-tab navigation"
```

---

## Phase 2: Data Layer

### Task 3: Create TypeScript Types

**Files:**
- Create: `src/types/index.ts`

**Step 1: Write type definitions**

Create `src/types/index.ts`:

```typescript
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
```

**Step 2: Commit**

```bash
git add src/types/
git commit -m "feat: add TypeScript type definitions"
```

---

### Task 4: Create Zustand Stores

**Files:**
- Create: `src/stores/alarmsStore.ts`
- Create: `src/stores/snoozeStore.ts`
- Create: `src/stores/settingsStore.ts`
- Create: `src/stores/index.ts`

**Step 1: Write alarms store**

Create `src/stores/alarmsStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alarm } from '../types';

interface AlarmsState {
  alarms: Alarm[];
  addAlarm: (alarm: Alarm) => void;
  updateAlarm: (id: string, updates: Partial<Alarm>) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
}

export const useAlarmsStore = create<AlarmsState>()(
  persist(
    (set) => ({
      alarms: [],

      addAlarm: (alarm) =>
        set((state) => ({ alarms: [...state.alarms, alarm] })),

      updateAlarm: (id, updates) =>
        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),

      deleteAlarm: (id) =>
        set((state) => ({
          alarms: state.alarms.filter((a) => a.id !== id),
        })),

      toggleAlarm: (id) =>
        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled } : a
          ),
        })),
    }),
    {
      name: 'alarms-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

**Step 2: Write snooze store**

Create `src/stores/snoozeStore.ts`:

```typescript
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
```

**Step 3: Write settings store**

Create `src/stores/settingsStore.ts`:

```typescript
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
```

**Step 4: Create barrel export**

Create `src/stores/index.ts`:

```typescript
export { useAlarmsStore } from './alarmsStore';
export { useSnoozeStore } from './snoozeStore';
export { useSettingsStore } from './settingsStore';
```

**Step 5: Commit**

```bash
git add src/stores/
git commit -m "feat: add Zustand stores for alarms, snooze, and settings"
```

---

### Task 5: Create Pricing Logic

**Files:**
- Create: `src/utils/pricing.ts`
- Create: `src/utils/pricing.test.ts`

**Step 1: Write failing tests for pricing logic**

Create `src/utils/pricing.test.ts`:

```typescript
import { getSnoozePrice, getIAPProductId } from './pricing';

describe('getSnoozePrice', () => {
  describe('easy tier', () => {
    it('returns 0 for first two snoozes (free)', () => {
      expect(getSnoozePrice('easy', 0)).toBe(0);
      expect(getSnoozePrice('easy', 1)).toBe(0);
    });

    it('returns $1 for snoozes 2-3', () => {
      expect(getSnoozePrice('easy', 2)).toBe(1);
      expect(getSnoozePrice('easy', 3)).toBe(1);
    });

    it('doubles price every two snoozes', () => {
      expect(getSnoozePrice('easy', 4)).toBe(2);
      expect(getSnoozePrice('easy', 5)).toBe(2);
      expect(getSnoozePrice('easy', 6)).toBe(4);
      expect(getSnoozePrice('easy', 7)).toBe(4);
    });

    it('caps at $16', () => {
      expect(getSnoozePrice('easy', 100)).toBe(16);
    });
  });

  describe('medium tier', () => {
    it('starts at $1', () => {
      expect(getSnoozePrice('medium', 0)).toBe(1);
    });

    it('doubles every snooze', () => {
      expect(getSnoozePrice('medium', 1)).toBe(2);
      expect(getSnoozePrice('medium', 2)).toBe(4);
      expect(getSnoozePrice('medium', 3)).toBe(8);
    });

    it('caps at $64', () => {
      expect(getSnoozePrice('medium', 100)).toBe(64);
    });
  });

  describe('hard tier', () => {
    it('starts at $1', () => {
      expect(getSnoozePrice('hard', 0)).toBe(1);
    });

    it('doubles every snooze', () => {
      expect(getSnoozePrice('hard', 1)).toBe(2);
      expect(getSnoozePrice('hard', 2)).toBe(4);
    });

    it('caps at $128', () => {
      expect(getSnoozePrice('hard', 100)).toBe(128);
    });
  });
});

describe('getIAPProductId', () => {
  it('returns null for free snoozes', () => {
    expect(getIAPProductId(0)).toBeNull();
  });

  it('maps prices to correct product IDs', () => {
    expect(getIAPProductId(1)).toBe('snooze_1');
    expect(getIAPProductId(2)).toBe('snooze_2');
    expect(getIAPProductId(4)).toBe('snooze_4');
    expect(getIAPProductId(8)).toBe('snooze_8');
    expect(getIAPProductId(16)).toBe('snooze_16');
    expect(getIAPProductId(32)).toBe('snooze_32');
    expect(getIAPProductId(64)).toBe('snooze_64');
    expect(getIAPProductId(128)).toBe('snooze_128');
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `npm test -- src/utils/pricing.test.ts`
Expected: FAIL - module not found

**Step 3: Implement pricing logic**

Create `src/utils/pricing.ts`:

```typescript
import { PunishmentTier, IAPProductId, IAP_PRODUCTS } from '../types';

const TIER_CONFIG = {
  easy: {
    freeSnoozes: 2,
    doublingInterval: 2, // price doubles every 2 snoozes
    cap: 16,
  },
  medium: {
    freeSnoozes: 0,
    doublingInterval: 1,
    cap: 64,
  },
  hard: {
    freeSnoozes: 0,
    doublingInterval: 1,
    cap: 128,
  },
} as const;

export function getSnoozePrice(tier: PunishmentTier, snoozeCount: number): number {
  const config = TIER_CONFIG[tier];

  // Free snoozes
  if (snoozeCount < config.freeSnoozes) {
    return 0;
  }

  // Calculate paid snooze index
  const paidSnoozeIndex = snoozeCount - config.freeSnoozes;

  // Calculate price: $1 * 2^(index / doublingInterval)
  const doublings = Math.floor(paidSnoozeIndex / config.doublingInterval);
  const price = Math.pow(2, doublings);

  return Math.min(price, config.cap);
}

export function getIAPProductId(price: number): IAPProductId | null {
  if (price === 0) return null;

  const priceToProduct: Record<number, IAPProductId> = {
    1: IAP_PRODUCTS.SNOOZE_1,
    2: IAP_PRODUCTS.SNOOZE_2,
    4: IAP_PRODUCTS.SNOOZE_4,
    8: IAP_PRODUCTS.SNOOZE_8,
    16: IAP_PRODUCTS.SNOOZE_16,
    32: IAP_PRODUCTS.SNOOZE_32,
    64: IAP_PRODUCTS.SNOOZE_64,
    128: IAP_PRODUCTS.SNOOZE_128,
  };

  return priceToProduct[price] ?? null;
}

export function formatPrice(price: number): string {
  if (price === 0) return 'Free';
  return `$${price}`;
}

export function getTierDisplayName(tier: PunishmentTier): string {
  const names: Record<PunishmentTier, string> = {
    easy: "Don't hurt the bank",
    medium: "I need help",
    hard: "Punish me",
  };
  return names[tier];
}

export function getTierProgression(tier: PunishmentTier): string {
  const progressions: Record<PunishmentTier, string> = {
    easy: "Free → Free → $1 → $1 → $2 → $2 → ... → $16",
    medium: "$1 → $2 → $4 → $8 → ... → $64",
    hard: "$1 → $2 → $4 → $8 → ... → $128",
  };
  return progressions[tier];
}
```

**Step 4: Run tests to verify they pass**

Run: `npm test -- src/utils/pricing.test.ts`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/utils/
git commit -m "feat: add pricing logic with TDD"
```

---

## Phase 3: UI Components with SwiftUI

### Task 6: Create Alarms List Screen

**Files:**
- Modify: `app/(tabs)/index.tsx`
- Create: `src/components/AlarmRow.tsx`

**Step 1: Create AlarmRow component using SwiftUI**

Create `src/components/AlarmRow.tsx`:

```tsx
import React from 'react';
import { Host, HStack, VStack, Text, Toggle, Spacer } from '@expo/ui/swift-ui';
import { Alarm } from '../types';

interface AlarmRowProps {
  alarm: Alarm;
  onToggle: (enabled: boolean) => void;
  onPress: () => void;
}

export function AlarmRow({ alarm, onToggle, onPress }: AlarmRowProps) {
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return { time: `${displayHours}:${minutes.toString().padStart(2, '0')}`, period };
  };

  const formatDays = (days: number[]) => {
    if (days.length === 0) return 'One-time';
    if (days.length === 7) return 'Every day';
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map((d) => dayNames[d]).join(', ');
  };

  const { time, period } = formatTime(alarm.time);

  return (
    <Host
      style={{ paddingVertical: 8 }}
      onTouchEnd={onPress}
    >
      <HStack>
        <VStack alignment="leading" spacing={2}>
          <HStack alignment="firstTextBaseline" spacing={4}>
            <Text
              style={{ fontSize: 48, fontWeight: '200' }}
              foregroundStyle={alarm.enabled ? 'primary' : 'secondary'}
            >
              {time}
            </Text>
            <Text
              style={{ fontSize: 24, fontWeight: '300' }}
              foregroundStyle={alarm.enabled ? 'primary' : 'secondary'}
            >
              {period}
            </Text>
          </HStack>
          <Text
            style={{ fontSize: 15 }}
            foregroundStyle="secondary"
          >
            {alarm.label || 'Alarm'}, {formatDays(alarm.daysOfWeek)}
          </Text>
        </VStack>
        <Spacer />
        <Toggle
          value={alarm.enabled}
          onValueChange={onToggle}
          tintColor="#FF9500"
        />
      </HStack>
    </Host>
  );
}
```

**Step 2: Update Alarms screen**

Modify `app/(tabs)/index.tsx`:

```tsx
import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Host, List, Section, Button, Text } from '@expo/ui/swift-ui';
import { useRouter } from 'expo-router';
import { useAlarmsStore } from '../../src/stores';
import { AlarmRow } from '../../src/components/AlarmRow';

export default function AlarmsScreen() {
  const router = useRouter();
  const { alarms, toggleAlarm } = useAlarmsStore();

  const handleAddAlarm = () => {
    router.push('/alarm/new');
  };

  const handleEditAlarm = (id: string) => {
    router.push(`/alarm/${id}`);
  };

  return (
    <View style={styles.container}>
      <Host style={styles.host}>
        {alarms.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 64, textAlign: 'center' }}>
              {'\u{1F4A4}'}
            </Text>
            <Text style={{ fontSize: 24, fontWeight: '600', textAlign: 'center' }}>
              No Alarms Yet
            </Text>
            <Text
              style={{ fontSize: 15, textAlign: 'center' }}
              foregroundStyle="secondary"
            >
              Add an alarm and start paying for your snoozes!
            </Text>
            <Button
              label="Add Alarm"
              onPress={handleAddAlarm}
              tintColor="#FF9500"
            />
          </View>
        ) : (
          <List>
            <Section>
              {alarms.map((alarm) => (
                <AlarmRow
                  key={alarm.id}
                  alarm={alarm}
                  onToggle={() => toggleAlarm(alarm.id)}
                  onPress={() => handleEditAlarm(alarm.id)}
                />
              ))}
            </Section>
          </List>
        )}
      </Host>

      {alarms.length > 0 && (
        <Pressable style={styles.fab} onPress={handleAddAlarm}>
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  host: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    gap: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF9500',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    fontSize: 32,
    color: '#000',
    fontWeight: '500',
  },
});
```

**Step 3: Run to verify alarms list renders**

Run: `npx expo start --dev-client`
Expected: Empty state shows, FAB visible when alarms exist

**Step 4: Commit**

```bash
git add app/ src/components/
git commit -m "feat: add Alarms list screen with SwiftUI components"
```

---

### Task 7: Create Alarm Editor Screen

**Files:**
- Create: `app/alarm/new.tsx`
- Create: `app/alarm/[id].tsx`

**Step 1: Create new alarm screen**

Create `app/alarm/new.tsx`:

```tsx
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Host,
  Form,
  Section,
  DatePicker,
  TextField,
  Toggle,
  Button,
  Text,
  HStack,
} from '@expo/ui/swift-ui';
import { useRouter } from 'expo-router';
import { useAlarmsStore } from '../../src/stores';
import { Alarm } from '../../src/types';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function NewAlarmScreen() {
  const router = useRouter();
  const { addAlarm } = useAlarmsStore();

  const [time, setTime] = useState(new Date());
  const [label, setLabel] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  const toggleDay = (dayIndex: number) => {
    setSelectedDays((prev) =>
      prev.includes(dayIndex)
        ? prev.filter((d) => d !== dayIndex)
        : [...prev, dayIndex].sort()
    );
  };

  const handleSave = () => {
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');

    const alarm: Alarm = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      time: `${hours}:${minutes}`,
      label,
      enabled: true,
      daysOfWeek: selectedDays,
    };

    addAlarm(alarm);
    router.back();
  };

  return (
    <View style={styles.container}>
      <Host style={styles.host}>
        <Form>
          <Section header="Time">
            <DatePicker
              value={time}
              onChange={setTime}
              mode="time"
              style={{ height: 200 }}
            />
          </Section>

          <Section header="Label">
            <TextField
              value={label}
              onChangeText={setLabel}
              placeholder="Alarm"
            />
          </Section>

          <Section header="Repeat">
            {DAYS.map((day, index) => (
              <HStack key={day}>
                <Text>{day}</Text>
                <Toggle
                  value={selectedDays.includes(index)}
                  onValueChange={() => toggleDay(index)}
                />
              </HStack>
            ))}
          </Section>
        </Form>

        <View style={styles.buttons}>
          <Button
            label="Cancel"
            onPress={() => router.back()}
            role="cancel"
          />
          <Button
            label="Save"
            onPress={handleSave}
            tintColor="#FF9500"
          />
        </View>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  host: {
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
});
```

**Step 2: Create edit alarm screen**

Create `app/alarm/[id].tsx`:

```tsx
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import {
  Host,
  Form,
  Section,
  DatePicker,
  TextField,
  Toggle,
  Button,
  Text,
  HStack,
} from '@expo/ui/swift-ui';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAlarmsStore } from '../../src/stores';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function EditAlarmScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alarms, updateAlarm, deleteAlarm } = useAlarmsStore();

  const alarm = alarms.find((a) => a.id === id);

  const [time, setTime] = useState(new Date());
  const [label, setLabel] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  useEffect(() => {
    if (alarm) {
      const [hours, minutes] = alarm.time.split(':').map(Number);
      const date = new Date();
      date.setHours(hours, minutes);
      setTime(date);
      setLabel(alarm.label);
      setSelectedDays(alarm.daysOfWeek);
    }
  }, [alarm]);

  if (!alarm) {
    return (
      <View style={styles.container}>
        <Text>Alarm not found</Text>
      </View>
    );
  }

  const toggleDay = (dayIndex: number) => {
    setSelectedDays((prev) =>
      prev.includes(dayIndex)
        ? prev.filter((d) => d !== dayIndex)
        : [...prev, dayIndex].sort()
    );
  };

  const handleSave = () => {
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');

    updateAlarm(id, {
      time: `${hours}:${minutes}`,
      label,
      daysOfWeek: selectedDays,
    });

    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Alarm',
      'Are you sure you want to delete this alarm?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAlarm(id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Host style={styles.host}>
        <Form>
          <Section header="Time">
            <DatePicker
              value={time}
              onChange={setTime}
              mode="time"
              style={{ height: 200 }}
            />
          </Section>

          <Section header="Label">
            <TextField
              value={label}
              onChangeText={setLabel}
              placeholder="Alarm"
            />
          </Section>

          <Section header="Repeat">
            {DAYS.map((day, index) => (
              <HStack key={day}>
                <Text>{day}</Text>
                <Toggle
                  value={selectedDays.includes(index)}
                  onValueChange={() => toggleDay(index)}
                />
              </HStack>
            ))}
          </Section>

          <Section>
            <Button
              label="Delete Alarm"
              onPress={handleDelete}
              role="destructive"
            />
          </Section>
        </Form>

        <View style={styles.buttons}>
          <Button
            label="Cancel"
            onPress={() => router.back()}
            role="cancel"
          />
          <Button
            label="Save"
            onPress={handleSave}
            tintColor="#FF9500"
          />
        </View>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  host: {
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
});
```

**Step 3: Run to verify alarm editor works**

Run: `npx expo start --dev-client`
Expected: Can create and edit alarms

**Step 4: Commit**

```bash
git add app/alarm/
git commit -m "feat: add alarm editor screens with SwiftUI Form"
```

---

### Task 8: Create Settings Screen

**Files:**
- Modify: `app/(tabs)/settings.tsx`

**Step 1: Implement settings screen**

Modify `app/(tabs)/settings.tsx`:

```tsx
import React from 'react';
import { View, StyleSheet, Linking } from 'react-native';
import {
  Host,
  Form,
  Section,
  Picker,
  Button,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import { useSettingsStore } from '../../src/stores';
import { PunishmentTier } from '../../src/types';
import { getTierDisplayName, getTierProgression } from '../../src/utils/pricing';

const TIERS: PunishmentTier[] = ['easy', 'medium', 'hard'];

export default function SettingsScreen() {
  const { punishmentTier, setPunishmentTier } = useSettingsStore();

  return (
    <View style={styles.container}>
      <Host style={styles.host}>
        <Form>
          <Section header="Punishment Level">
            <Picker
              selectedValue={punishmentTier}
              onValueChange={(value) => setPunishmentTier(value as PunishmentTier)}
            >
              {TIERS.map((tier) => (
                <Picker.Item
                  key={tier}
                  label={getTierDisplayName(tier)}
                  value={tier}
                />
              ))}
            </Picker>

            <VStack alignment="leading" spacing={4}>
              <Text foregroundStyle="secondary" style={{ fontSize: 13 }}>
                Progression:
              </Text>
              <Text foregroundStyle="secondary" style={{ fontSize: 13 }}>
                {getTierProgression(punishmentTier)}
              </Text>
              <Text foregroundStyle="secondary" style={{ fontSize: 13 }}>
                Resets daily at midnight.
              </Text>
            </VStack>
          </Section>

          <Section header="About">
            <Button
              label="Restore Purchases"
              onPress={() => {
                // Will be implemented with IAP
              }}
            />
            <Button
              label="Privacy Policy"
              onPress={() => Linking.openURL('https://example.com/privacy')}
            />
            <Button
              label="Terms of Service"
              onPress={() => Linking.openURL('https://example.com/terms')}
            />
          </Section>

          <Section>
            <VStack alignment="center" spacing={4}>
              <Text foregroundStyle="secondary" style={{ fontSize: 13 }}>
                Pay to Snooze v2.0.0
              </Text>
              <Text foregroundStyle="tertiary" style={{ fontSize: 11 }}>
                Based on the viral tweet by @Karim_RC
              </Text>
            </VStack>
          </Section>
        </Form>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  host: {
    flex: 1,
  },
});
```

**Step 2: Run to verify settings work**

Run: `npx expo start --dev-client`
Expected: Can change punishment tier, selection persists

**Step 3: Commit**

```bash
git add app/
git commit -m "feat: add Settings screen with punishment tier picker"
```

---

### Task 9: Create Shame Report Screen

**Files:**
- Modify: `app/(tabs)/shame.tsx`
- Create: `src/utils/stats.ts`

**Step 1: Create stats calculation utility**

Create `src/utils/stats.ts`:

```typescript
import { SnoozeRecord, ShameStats } from '../types';

export function calculateStats(records: SnoozeRecord[]): ShameStats {
  const totalSpent = records.reduce((sum, r) => sum + r.amount, 0);
  const totalSnoozes = records.length;

  // Calculate weekly spending (last 7 days)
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
  { name: 'Morning Champion', emoji: '\u{1F3C6}', minSpent: 0, maxSpent: 0 },
  { name: 'Occasional Sinner', emoji: '\u{1F607}', minSpent: 1, maxSpent: 10 },
  { name: 'Committed Snoozer', emoji: '\u{1F62C}', minSpent: 11, maxSpent: 50 },
  { name: 'Sleep Addict', emoji: '\u{1F635}', minSpent: 51, maxSpent: 100 },
  { name: 'Professional Sleeper', emoji: '\u{1F6CC}', minSpent: 101, maxSpent: 250 },
  { name: 'Lost Cause', emoji: '\u{1F480}', minSpent: 251, maxSpent: Infinity },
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
    { emoji: '\u{2615}', item: 'lattes', price: 5 },
    { emoji: '\u{1F32F}', item: 'burritos', price: 12 },
    { emoji: '\u{1F4D6}', item: 'books', price: 15 },
    { emoji: '\u{1F3AC}', item: 'movie tickets', price: 15 },
    { emoji: '\u{1F355}', item: 'pizzas', price: 20 },
  ];

  return items
    .map((item) => ({
      ...item,
      count: Math.floor(amount / item.price),
    }))
    .filter((item) => item.count > 0);
}
```

**Step 2: Implement Shame Report screen**

Modify `app/(tabs)/shame.tsx`:

```tsx
import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Host, VStack, HStack, Text, Spacer, Divider } from '@expo/ui/swift-ui';
import { useSnoozeStore } from '../../src/stores';
import {
  calculateStats,
  getShameLevel,
  getNextShameLevel,
  getCouldHaveBought,
} from '../../src/utils/stats';

export default function ShameScreen() {
  const { records } = useSnoozeStore();

  const stats = useMemo(() => calculateStats(records), [records]);
  const shameLevel = useMemo(() => getShameLevel(stats.totalSpent), [stats.totalSpent]);
  const nextLevel = useMemo(() => getNextShameLevel(stats.totalSpent), [stats.totalSpent]);
  const couldHaveBought = useMemo(() => getCouldHaveBought(stats.totalSpent), [stats.totalSpent]);

  const maxWeeklySpend = Math.max(...stats.weeklySpending.map((d) => d.amount), 1);

  return (
    <View style={styles.container}>
      <Host style={styles.host}>
        <VStack spacing={24} style={{ padding: 20 }}>
          {/* Total Spent */}
          <VStack alignment="center" spacing={4}>
            <Text style={{ fontSize: 64, fontWeight: '700' }}>
              ${stats.totalSpent.toFixed(2)}
            </Text>
            <Text foregroundStyle="secondary">
              Total Snooze Spending
            </Text>
          </VStack>

          <Divider />

          {/* Weekly Chart */}
          <VStack alignment="leading" spacing={12}>
            <Text style={{ fontSize: 17, fontWeight: '600' }}>
              This Week
            </Text>
            <HStack spacing={8} alignment="bottom">
              {stats.weeklySpending.map((day, index) => {
                const height = Math.max((day.amount / maxWeeklySpend) * 100, 4);
                const dayName = new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
                return (
                  <VStack key={index} alignment="center" spacing={4}>
                    <View style={[styles.bar, { height }]} />
                    <Text foregroundStyle="secondary" style={{ fontSize: 11 }}>
                      {dayName}
                    </Text>
                  </VStack>
                );
              })}
            </HStack>
          </VStack>

          <Divider />

          {/* Shame Level */}
          <VStack alignment="leading" spacing={8}>
            <Text style={{ fontSize: 17, fontWeight: '600' }}>
              Shame Level
            </Text>
            <HStack spacing={12}>
              <Text style={{ fontSize: 48 }}>{shameLevel.emoji}</Text>
              <VStack alignment="leading">
                <Text style={{ fontSize: 20, fontWeight: '500' }}>
                  {shameLevel.name}
                </Text>
                {nextLevel && (
                  <Text foregroundStyle="secondary" style={{ fontSize: 13 }}>
                    ${nextLevel.minSpent - stats.totalSpent} more until "{nextLevel.name}"
                  </Text>
                )}
              </VStack>
            </HStack>
          </VStack>

          {couldHaveBought.length > 0 && (
            <>
              <Divider />

              {/* Could Have Bought */}
              <VStack alignment="leading" spacing={8}>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                  You Could Have Bought
                </Text>
                {couldHaveBought.slice(0, 3).map((item, index) => (
                  <HStack key={index} spacing={8}>
                    <Text style={{ fontSize: 20 }}>{item.emoji}</Text>
                    <Text foregroundStyle="secondary">
                      {item.count} {item.item}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </>
          )}

          <Spacer />
        </VStack>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  host: {
    flex: 1,
  },
  bar: {
    width: 32,
    backgroundColor: '#FF9500',
    borderRadius: 4,
    minHeight: 4,
  },
});
```

**Step 3: Run to verify Shame Report renders**

Run: `npx expo start --dev-client`
Expected: Shows $0.00 total, empty chart, "Morning Champion" level

**Step 4: Commit**

```bash
git add app/ src/utils/stats.ts
git commit -m "feat: add Shame Report screen with stats and shame levels"
```

---

## Phase 4: Alarm Ringing & Payment Flow

### Task 10: Create Ringing Screen

**Files:**
- Create: `app/ringing/[id].tsx`
- Create: `src/components/HoldToWakeButton.tsx`

**Step 1: Create Hold to Wake button component**

Create `src/components/HoldToWakeButton.tsx`:

```tsx
import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';

interface HoldToWakeButtonProps {
  onComplete: () => void;
}

export function HoldToWakeButton({ onComplete }: HoldToWakeButtonProps) {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const holdInterval = useRef<NodeJS.Timeout | null>(null);

  const startHold = () => {
    setIsHolding(true);
    setProgress(0);
    progressAnim.setValue(0);

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start();

    let currentProgress = 0;
    holdInterval.current = setInterval(async () => {
      currentProgress += 1 / 30;
      setProgress(currentProgress);

      if (currentProgress >= 1) {
        clearInterval(holdInterval.current!);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onComplete();
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }, 100);
  };

  const endHold = () => {
    if (holdInterval.current) {
      clearInterval(holdInterval.current);
    }
    setIsHolding(false);
    setProgress(0);
    progressAnim.setValue(0);
  };

  return (
    <Pressable
      style={[styles.button, isHolding && styles.buttonHolding]}
      onPressIn={startHold}
      onPressOut={endHold}
    >
      <View style={styles.progressBackground}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              })
            }
          ]}
        />
      </View>
      <Text style={styles.buttonText}>
        {isHolding ? `Hold... ${Math.round(progress * 100)}%` : 'Hold to Wake Up'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  buttonHolding: {
    borderColor: '#34C759',
  },
  progressBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'rgba(52, 199, 89, 0.3)',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '500',
  },
});
```

**Step 2: Create Ringing screen**

Create `app/ringing/[id].tsx`:

```tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAlarmsStore, useSnoozeStore, useSettingsStore } from '../../src/stores';
import { getSnoozePrice, formatPrice, getIAPProductId } from '../../src/utils/pricing';
import { HoldToWakeButton } from '../../src/components/HoldToWakeButton';

export default function RingingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { alarms } = useAlarmsStore();
  const { getSnoozeCount, incrementSnooze, resetIfNewDay } = useSnoozeStore();
  const { punishmentTier } = useSettingsStore();

  const alarm = alarms.find((a) => a.id === id);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Reset daily count if needed
  useEffect(() => {
    resetIfNewDay();
  }, []);

  const snoozeCount = getSnoozeCount();
  const currentPrice = getSnoozePrice(punishmentTier, snoozeCount);
  const productId = getIAPProductId(currentPrice);

  // Animations
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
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
    if (isPurchasing) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (currentPrice === 0) {
      // Free snooze
      incrementSnooze(id, 0, punishmentTier);
      // TODO: Schedule snooze alarm via AlarmKit
      router.back();
      return;
    }

    // TODO: Implement IAP purchase
    setIsPurchasing(true);

    // Placeholder: simulate purchase
    setTimeout(() => {
      incrementSnooze(id, currentPrice, punishmentTier);
      setIsPurchasing(false);
      router.back();
    }, 1000);
  };

  const handleDismiss = () => {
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
            {
              transform: [
                { scale: pulseAnim },
                { translateX: shakeAnim }
              ]
            }
          ]}
        >
          {formatTime(alarm.time)}
        </Animated.Text>

        <Text style={styles.label}>{alarm.label || 'Alarm'}</Text>

        {snoozeCount > 0 && (
          <View style={styles.shameContainer}>
            <Text style={styles.shameText}>
              You've snoozed {snoozeCount} time{snoozeCount > 1 ? 's' : ''} today
            </Text>
          </View>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <Pressable
          style={[styles.snoozeButton, isPurchasing && styles.snoozeButtonDisabled]}
          onPress={handleSnooze}
          disabled={isPurchasing}
        >
          <Text style={styles.appleIcon}></Text>
          <Text style={styles.snoozeButtonText}>
            {isPurchasing ? 'Processing...' : 'Pay to Snooze'}
          </Text>
          <Text style={styles.priceText}>{formatPrice(currentPrice)}</Text>
        </Pressable>

        {currentPrice > 0 && snoozeCount > 0 && (
          <Text style={styles.escalationText}>
            Price increased! Keep snoozing and it gets worse.
          </Text>
        )}

        <HoldToWakeButton onComplete={handleDismiss} />

        <Text style={styles.freeText}>
          (Free, but requires commitment)
        </Text>
      </View>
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
  shameContainer: {
    marginTop: 24,
    backgroundColor: 'rgba(255,59,48,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  shameText: {
    color: '#FF3B30',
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
    marginBottom: 8,
    shadowColor: '#FF9500',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  snoozeButtonDisabled: {
    opacity: 0.6,
  },
  appleIcon: {
    fontSize: 20,
    color: '#000',
    marginRight: 8,
  },
  snoozeButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
  priceText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  escalationText: {
    color: '#FF9500',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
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
});
```

**Step 3: Add test button to Alarms screen for development**

Add to `app/(tabs)/index.tsx` (temporary, for testing):

```tsx
// Add after the FAB, inside the container
{alarms.length > 0 && (
  <Pressable
    style={[styles.fab, { bottom: 90, backgroundColor: '#FF3B30' }]}
    onPress={() => router.push(`/ringing/${alarms[0].id}`)}
  >
    <Text style={styles.fabText}>!</Text>
  </Pressable>
)}
```

**Step 4: Run to verify ringing screen works**

Run: `npx expo start --dev-client`
Expected: Can trigger ringing screen, snooze increments count, hold to dismiss works

**Step 5: Commit**

```bash
git add app/ringing/ src/components/HoldToWakeButton.tsx
git commit -m "feat: add alarm ringing screen with snooze and hold-to-dismiss"
```

---

## Phase 5: In-App Purchases

### Task 11: Implement IAP Service

**Files:**
- Create: `src/services/iap.ts`
- Create: `src/hooks/usePurchases.ts`

**Step 1: Create IAP service**

Create `src/services/iap.ts`:

```typescript
import * as IAP from 'expo-iap';
import { IAP_PRODUCTS, IAPProductId } from '../types';

const PRODUCT_IDS = Object.values(IAP_PRODUCTS);

export interface IAPService {
  initialize: () => Promise<void>;
  getProducts: () => Promise<IAP.Product[]>;
  purchase: (productId: IAPProductId) => Promise<boolean>;
  finishTransaction: (purchase: IAP.Purchase) => Promise<void>;
}

class IAPServiceImpl implements IAPService {
  private initialized = false;
  private products: IAP.Product[] = [];

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await IAP.initConnection();
      this.products = await IAP.getProducts(PRODUCT_IDS);
      this.initialized = true;
    } catch (error) {
      console.error('IAP initialization failed:', error);
      throw error;
    }
  }

  async getProducts(): Promise<IAP.Product[]> {
    if (!this.initialized) {
      await this.initialize();
    }
    return this.products;
  }

  async purchase(productId: IAPProductId): Promise<boolean> {
    try {
      const purchase = await IAP.requestPurchase(productId);
      if (purchase) {
        await this.finishTransaction(purchase);
        return true;
      }
      return false;
    } catch (error: any) {
      if (error.code === 'E_USER_CANCELLED') {
        return false;
      }
      throw error;
    }
  }

  async finishTransaction(purchase: IAP.Purchase): Promise<void> {
    await IAP.finishTransaction({
      purchase,
      isConsumable: true,
    });
  }
}

export const iapService = new IAPServiceImpl();
```

**Step 2: Create usePurchases hook**

Create `src/hooks/usePurchases.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';
import * as IAP from 'expo-iap';
import { iapService } from '../services/iap';
import { IAPProductId } from '../types';

export function usePurchases() {
  const [isReady, setIsReady] = useState(false);
  const [products, setProducts] = useState<IAP.Product[]>([]);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await iapService.initialize();
        const prods = await iapService.getProducts();
        setProducts(prods);
        setIsReady(true);
      } catch (e: any) {
        setError(e.message);
      }
    };

    init();
  }, []);

  const purchase = useCallback(async (productId: IAPProductId): Promise<boolean> => {
    if (!isReady || isPurchasing) return false;

    setIsPurchasing(true);
    setError(null);

    try {
      const success = await iapService.purchase(productId);
      return success;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setIsPurchasing(false);
    }
  }, [isReady, isPurchasing]);

  const getProductPrice = useCallback((productId: IAPProductId): string | null => {
    const product = products.find((p) => p.productId === productId);
    return product?.localizedPrice ?? null;
  }, [products]);

  return {
    isReady,
    isPurchasing,
    error,
    purchase,
    getProductPrice,
  };
}
```

**Step 3: Create barrel export for hooks**

Create `src/hooks/index.ts`:

```typescript
export { usePurchases } from './usePurchases';
```

**Step 4: Commit**

```bash
git add src/services/ src/hooks/
git commit -m "feat: add IAP service and usePurchases hook"
```

---

### Task 12: Integrate IAP into Ringing Screen

**Files:**
- Modify: `app/ringing/[id].tsx`

**Step 1: Update ringing screen with real IAP**

Modify `app/ringing/[id].tsx` - update the handleSnooze function and add hook:

```tsx
// Add import at top
import { usePurchases } from '../../src/hooks';

// Inside component, add hook
const { isReady: iapReady, isPurchasing: iapPurchasing, purchase, error: iapError } = usePurchases();

// Replace handleSnooze function
const handleSnooze = async () => {
  if (isPurchasing || iapPurchasing) return;

  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

  if (currentPrice === 0) {
    // Free snooze
    incrementSnooze(id, 0, punishmentTier);
    // TODO: Schedule snooze alarm via AlarmKit
    router.back();
    return;
  }

  if (!productId) {
    console.error('No product ID for price:', currentPrice);
    return;
  }

  setIsPurchasing(true);

  try {
    const success = await purchase(productId);
    if (success) {
      incrementSnooze(id, currentPrice, punishmentTier);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // TODO: Schedule snooze alarm via AlarmKit
      router.back();
    }
  } catch (e) {
    console.error('Purchase failed:', e);
  } finally {
    setIsPurchasing(false);
  }
};

// Update isPurchasing references
const isLoading = isPurchasing || iapPurchasing;
```

**Step 2: Run to verify IAP integration compiles**

Run: `npx expo start --dev-client`
Expected: App compiles, purchase would fail gracefully (no products in sandbox yet)

**Step 3: Commit**

```bash
git add app/ringing/
git commit -m "feat: integrate IAP into ringing screen"
```

---

## Phase 6: AlarmKit Integration (Native Module)

### Task 13: Create AlarmKit Expo Module

**Files:**
- Create: `modules/alarm-kit/`
- Create: `modules/alarm-kit/expo-module.config.json`
- Create: `modules/alarm-kit/ios/AlarmKitModule.swift`
- Create: `modules/alarm-kit/src/index.ts`

**Step 1: Create module config**

Create `modules/alarm-kit/expo-module.config.json`:

```json
{
  "platforms": ["ios"],
  "ios": {
    "modules": ["AlarmKitModule"]
  }
}
```

**Step 2: Create Swift module**

Create `modules/alarm-kit/ios/AlarmKitModule.swift`:

```swift
import ExpoModulesCore
import AlarmKit

public class AlarmKitModule: Module {
    public func definition() -> ModuleDefinition {
        Name("AlarmKit")

        AsyncFunction("requestAuthorization") { () async throws -> Bool in
            let manager = AlarmManager.shared
            switch manager.authorizationState {
            case .notDetermined:
                let state = try await manager.requestAuthorization()
                return state == .authorized
            case .authorized:
                return true
            case .denied:
                return false
            @unknown default:
                return false
            }
        }

        AsyncFunction("getAuthorizationState") { () -> String in
            let manager = AlarmManager.shared
            switch manager.authorizationState {
            case .notDetermined:
                return "notDetermined"
            case .authorized:
                return "authorized"
            case .denied:
                return "denied"
            @unknown default:
                return "unknown"
            }
        }

        AsyncFunction("scheduleAlarm") { (id: String, hour: Int, minute: Int, label: String, weekdays: [Int]?) async throws -> Void in
            let manager = AlarmManager.shared

            let time = Alarm.Schedule.Relative.Time(hour: hour, minute: minute)

            let schedule: Alarm.Schedule
            if let weekdays = weekdays, !weekdays.isEmpty {
                let days = weekdays.compactMap { Alarm.Schedule.Relative.Recurrence.Weekday(rawValue: $0) }
                schedule = .relative(Alarm.Schedule.Relative(time: time, repeats: .weekly(Set(days))))
            } else {
                schedule = .relative(Alarm.Schedule.Relative(time: time, repeats: nil))
            }

            let alert = AlarmPresentation.Alert(
                title: label.isEmpty ? "Wake Up!" : label,
                stopButton: AlarmButton(text: "Stop", systemImageName: "checkmark")
            )

            let attributes = AlarmAttributes<EmptyMetadata>(
                presentation: AlarmPresentation(alert: alert),
                tintColor: .orange
            )

            let config = AlarmConfiguration.alarm(schedule: schedule, attributes: attributes)

            try await manager.schedule(id: UUID(uuidString: id) ?? UUID(), configuration: config)
        }

        AsyncFunction("scheduleSnooze") { (id: String, durationMinutes: Int, label: String) async throws -> Void in
            let manager = AlarmManager.shared

            let alert = AlarmPresentation.Alert(
                title: "Snooze Over!",
                stopButton: AlarmButton(text: "I'm Up!", systemImageName: "checkmark")
            )

            let attributes = AlarmAttributes<EmptyMetadata>(
                presentation: AlarmPresentation(alert: alert),
                tintColor: .orange
            )

            let config = AlarmConfiguration.timer(
                duration: TimeInterval(durationMinutes * 60),
                attributes: attributes
            )

            try await manager.schedule(id: UUID(uuidString: id) ?? UUID(), configuration: config)
        }

        AsyncFunction("cancelAlarm") { (id: String) async throws -> Void in
            let manager = AlarmManager.shared
            if let uuid = UUID(uuidString: id) {
                try await manager.cancel(id: uuid)
            }
        }

        AsyncFunction("cancelAllAlarms") { () async throws -> Void in
            let manager = AlarmManager.shared
            try await manager.cancelAll()
        }
    }
}

struct EmptyMetadata: AlarmMetadata {}
```

**Step 3: Create TypeScript bindings**

Create `modules/alarm-kit/src/index.ts`:

```typescript
import { NativeModule, requireNativeModule } from 'expo-modules-core';

interface AlarmKitModule extends NativeModule {
  requestAuthorization(): Promise<boolean>;
  getAuthorizationState(): Promise<'notDetermined' | 'authorized' | 'denied' | 'unknown'>;
  scheduleAlarm(id: string, hour: number, minute: number, label: string, weekdays?: number[]): Promise<void>;
  scheduleSnooze(id: string, durationMinutes: number, label: string): Promise<void>;
  cancelAlarm(id: string): Promise<void>;
  cancelAllAlarms(): Promise<void>;
}

const AlarmKit = requireNativeModule<AlarmKitModule>('AlarmKit');

export async function requestAuthorization(): Promise<boolean> {
  return AlarmKit.requestAuthorization();
}

export async function getAuthorizationState(): Promise<string> {
  return AlarmKit.getAuthorizationState();
}

export async function scheduleAlarm(
  id: string,
  hour: number,
  minute: number,
  label: string,
  weekdays?: number[]
): Promise<void> {
  return AlarmKit.scheduleAlarm(id, hour, minute, label, weekdays);
}

export async function scheduleSnooze(
  id: string,
  durationMinutes: number,
  label: string
): Promise<void> {
  return AlarmKit.scheduleSnooze(id, durationMinutes, label);
}

export async function cancelAlarm(id: string): Promise<void> {
  return AlarmKit.cancelAlarm(id);
}

export async function cancelAllAlarms(): Promise<void> {
  return AlarmKit.cancelAllAlarms();
}
```

**Step 4: Create package.json for module**

Create `modules/alarm-kit/package.json`:

```json
{
  "name": "alarm-kit",
  "version": "1.0.0",
  "main": "src/index.ts",
  "types": "src/index.ts"
}
```

**Step 5: Update app.json to include module**

Add to `app.json` plugins array:

```json
"plugins": [
  "expo-router",
  "@expo/ui",
  "expo-iap",
  "./modules/alarm-kit"
]
```

**Step 6: Commit**

```bash
git add modules/ app.json
git commit -m "feat: add AlarmKit Expo module for native iOS alarms"
```

---

### Task 14: Integrate AlarmKit into App

**Files:**
- Create: `src/services/alarms.ts`
- Modify: `app/(tabs)/index.tsx`
- Modify: `app/ringing/[id].tsx`

**Step 1: Create alarm scheduling service**

Create `src/services/alarms.ts`:

```typescript
import * as AlarmKit from '../../modules/alarm-kit/src';
import { Alarm } from '../types';

export async function requestAlarmPermission(): Promise<boolean> {
  return AlarmKit.requestAuthorization();
}

export async function getAlarmPermissionState(): Promise<string> {
  return AlarmKit.getAuthorizationState();
}

export async function scheduleAlarm(alarm: Alarm): Promise<void> {
  const [hours, minutes] = alarm.time.split(':').map(Number);

  await AlarmKit.scheduleAlarm(
    alarm.id,
    hours,
    minutes,
    alarm.label || 'Alarm',
    alarm.daysOfWeek.length > 0 ? alarm.daysOfWeek : undefined
  );
}

export async function scheduleSnooze(alarmId: string, label: string): Promise<void> {
  // Generate unique ID for snooze
  const snoozeId = `${alarmId}-snooze-${Date.now()}`;
  await AlarmKit.scheduleSnooze(snoozeId, 9, label);
}

export async function cancelAlarm(alarmId: string): Promise<void> {
  await AlarmKit.cancelAlarm(alarmId);
}

export async function syncAlarms(alarms: Alarm[]): Promise<void> {
  // Cancel all and reschedule enabled ones
  await AlarmKit.cancelAllAlarms();

  for (const alarm of alarms.filter((a) => a.enabled)) {
    await scheduleAlarm(alarm);
  }
}
```

**Step 2: Add permission request to alarms screen**

Modify `app/(tabs)/index.tsx` - add useEffect for permission:

```tsx
// Add import
import { requestAlarmPermission, syncAlarms } from '../../src/services/alarms';

// Add inside component
useEffect(() => {
  const setup = async () => {
    const granted = await requestAlarmPermission();
    if (granted) {
      await syncAlarms(alarms);
    }
  };
  setup();
}, []);

// Sync alarms when they change
useEffect(() => {
  syncAlarms(alarms.filter((a) => a.enabled));
}, [alarms]);
```

**Step 3: Add snooze scheduling to ringing screen**

Modify `app/ringing/[id].tsx` - update handleSnooze:

```tsx
// Add import
import { scheduleSnooze } from '../../src/services/alarms';

// In handleSnooze, after incrementSnooze calls:
await scheduleSnooze(id, alarm.label || 'Alarm');
```

**Step 4: Commit**

```bash
git add src/services/alarms.ts app/
git commit -m "feat: integrate AlarmKit for alarm scheduling"
```

---

## Phase 7: Polish & Testing

### Task 15: Add Tab Bar Icons

**Files:**
- Modify: `app/(tabs)/_layout.tsx`

**Step 1: Update tab layout with SF Symbols**

Modify `app/(tabs)/_layout.tsx`:

```tsx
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
        name="shame"
        options={{
          title: 'Shame Report',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'stats-chart' : 'stats-chart-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'settings' : 'settings-outline'}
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

**Step 2: Install vector icons if needed**

Run: `npx expo install @expo/vector-icons`

**Step 3: Commit**

```bash
git add app/ package.json
git commit -m "feat: add tab bar icons"
```

---

### Task 16: Create Development Build

**Files:**
- Create: `eas.json`

**Step 1: Create EAS config**

Create `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  },
  "submit": {
    "production": {}
  }
}
```

**Step 2: Build development client**

Run: `npx eas build --profile development --platform ios`
Expected: Build starts, dev client generated

**Step 3: Commit**

```bash
git add eas.json
git commit -m "chore: add EAS build config"
```

---

### Task 17: Final Integration Test

**Step 1: Run full test flow**

1. Launch app with dev client
2. Create an alarm
3. Verify it appears in list
4. Toggle alarm on/off
5. Go to Settings, change punishment tier
6. Trigger ringing screen (test button)
7. Verify snooze price matches tier
8. Hold to dismiss
9. Verify Shame Report updates

**Step 2: Commit all final changes**

```bash
git add -A
git commit -m "chore: final integration and polish"
```

---

## Summary

This plan rebuilds Pay to Snooze with:

- **Expo 55** with native development client
- **Expo Router** with 3-tab native navigation
- **@expo/ui SwiftUI** components for iOS-native feel
- **AlarmKit** via custom Expo Module for reliable system alarms
- **expo-iap** for real consumable purchases
- **Zustand** for state management with persistence
- **Three punishment tiers** with daily reset

Total tasks: 17
Estimated phases: 7 (Setup, Data, UI, Ringing, IAP, AlarmKit, Polish)
