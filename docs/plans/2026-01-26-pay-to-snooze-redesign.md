# Pay to Snooze - Redesign Specification

## Overview

Rebuild the Pay to Snooze app with modern Expo 55, native iOS components, and real in-app purchases. Based on the viral tweet concept: "Alarm app but you have to pay to Snooze."

## Target Platform

- **iOS 26+** (required for AlarmKit)
- **Expo SDK 55** (beta)
- **Development build** (required for SwiftUI components and IAP)

## Architecture

### File Structure

```
pay-to-snooze/
├── app/
│   ├── _layout.tsx              # Root layout
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab bar (3 tabs)
│   │   ├── index.tsx            # Alarms tab
│   │   ├── shame.tsx            # Shame Report tab
│   │   └── settings.tsx         # Settings tab
│   ├── alarm/
│   │   ├── [id].tsx             # Edit alarm
│   │   └── new.tsx              # Create alarm
│   └── ringing/
│       └── [id].tsx             # Payment flow screen
├── src/
│   ├── components/              # Shared UI components
│   ├── hooks/                   # useAlarms, usePurchases, etc.
│   ├── stores/                  # Zustand stores
│   ├── services/                # AlarmKit, IAP services
│   └── types/                   # TypeScript interfaces
├── app.json
└── package.json
```

### Navigation

- **Expo Router** with file-based routing
- **3 native tabs:** Alarms, Shame Report, Settings
- **Modal routes:** Alarm editor, Ringing/payment screen

## Data Model

```typescript
type PunishmentTier = 'easy' | 'medium' | 'hard';

interface Alarm {
  id: string;
  time: string;              // "HH:MM"
  label: string;
  enabled: boolean;
  daysOfWeek: number[];      // 0-6 (Sun-Sat), empty = one-time
}

interface DailySnoozeState {
  date: string;              // "YYYY-MM-DD"
  snoozeCount: number;       // Resets daily
}

interface SnoozeRecord {
  id: string;
  alarmId: string;
  timestamp: string;
  amount: number;            // 0 for free snoozes
  tier: PunishmentTier;
}

interface UserSettings {
  punishmentTier: PunishmentTier;
  onboardingComplete: boolean;
}
```

### State Management

| Store | Purpose | Persisted |
|-------|---------|-----------|
| `useAlarmsStore` | Alarm CRUD, enabled state | Yes |
| `useSnoozeStore` | Daily count, history | Yes |
| `useSettingsStore` | Punishment tier | Yes |
| `usePurchaseStore` | IAP products, transactions | No |

## Punishment Tiers

All tiers reset snooze count daily at midnight.

### Easy - "Don't hurt the bank"

- First snooze free
- Each price tier used twice
- Progression: Free → Free → $1 → $1 → $2 → $2 → $4 → $4 → $8 → $8 → $16 → $16...
- Cap: $16

### Medium - "I need help"

- Starts at $1
- Each tier once
- Progression: $1 → $2 → $4 → $8 → $16 → $32 → $64...
- Cap: $64

### Hard - "Punish me"

- Starts at $1
- Each tier once
- Progression: $1 → $2 → $4 → $8 → $16 → $32 → $64 → $99...
- Cap: $99

## In-App Purchases

### Products (8 Consumables)

| Product ID | App Store Tier | Price |
|------------|----------------|-------|
| `snooze_1` | Tier 1 | $0.99 |
| `snooze_2` | Tier 2 | $1.99 |
| `snooze_4` | Tier 4 | $3.99 |
| `snooze_8` | Tier 8 | $7.99 |
| `snooze_16` | Tier 16 | $15.99 |
| `snooze_32` | Tier 32 | $31.99 |
| `snooze_64` | Tier 50 | $49.99 |
| `snooze_128` | Tier 87 | $99.99 |

### Purchase Flow

1. User taps "Pay to Snooze" on ringing screen
2. Calculate required price: `getSnoozePrice(tier, snoozeCount)`
3. Map to nearest IAP product (round up)
4. Show native iOS payment sheet
5. On success: increment snoozeCount, record transaction, schedule +9 min alarm
6. On cancel/fail: stay on ringing screen

## AlarmKit Integration

### Why AlarmKit

iOS 26 introduced AlarmKit, giving third-party apps the same capabilities as the native Clock app:

- Bypasses Silent mode and Focus modes
- Full-screen alarm UI on Lock Screen
- Dynamic Island integration
- Apple Watch sync
- System-level reliability (no notification hacks)

### Implementation

```
AlarmKit schedules alarm
        ↓
System alarm UI fires (guaranteed)
        ↓
User taps Snooze → App Intent triggers
        ↓
Our ringing screen opens for payment
        ↓
Payment success → AlarmKit schedules +9 min
Payment cancel → Return to system alarm
```

### Requirements

- Register alarm sounds in app bundle
- Define `AlarmConfiguration` per alarm
- Implement `AlarmAttributes` for Live Activity
- Handle `SnoozeIntent` via App Intents framework

## UI Components

Using `@expo/ui/swift-ui` for native iOS feel:

| Screen | Components |
|--------|------------|
| Alarms list | List, Section, Toggle |
| Alarm editor | Form, DatePicker, TextField, Toggle |
| Settings | Form, Picker, Section |
| Shame Report | Custom + SwiftUI charts |
| Ringing screen | Custom (dark UI, animations) |

## Shame Report

### Display

- Total spending (large, prominent)
- Weekly bar chart
- Current shame level with progress to next
- "Could have bought" comparisons

### Shame Levels

| Total Spent | Level | Emoji |
|-------------|-------|-------|
| $0 | Morning Champion | 🏆 |
| $1-10 | Occasional Sinner | 😇 |
| $11-50 | Committed Snoozer | 😬 |
| $51-100 | Sleep Addict | 😵 |
| $101-250 | Professional Sleeper | 🛌 |
| $250+ | Lost Cause | 💀 |

## Error Handling

### IAP Failures

| Scenario | Behavior |
|----------|----------|
| No internet | Error toast, hold-to-dismiss available |
| Purchase failed | Return to ringing, alarm continues |
| Purchase pending | "Waiting for approval", keep ringing |

### AlarmKit Edge Cases

| Scenario | Behavior |
|----------|----------|
| User dismisses via system UI | Counts as free wake-up |
| Daily reset | Snooze count resets at midnight |

## Onboarding

1. Welcome screen explaining concept
2. Punishment tier selection
3. Notification permission request
4. Create first alarm prompt

No account or login required - fully local data.

## Dependencies

```json
{
  "expo": "~55.0.0",
  "@expo/ui": "latest",
  "expo-router": "latest",
  "expo-in-app-purchases": "latest",
  "expo-notifications": "latest",
  "zustand": "latest",
  "@react-native-async-storage/async-storage": "latest"
}
```

Note: AlarmKit requires native module implementation via Expo Modules API.

## Out of Scope

- Android support (AlarmKit is iOS-only)
- Cloud sync / accounts
- Social features
- Charity donation mode
