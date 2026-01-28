# Snooze Credits - Design Specification

## Overview

A pivot from the original "Pay to Snooze" model (charging users to snooze) to a credit-based consumable model. This reframes the app from "punishment for snoozing" to "resource management," addressing App Store compliance concerns while maintaining the core behavioral incentive.

## Problem

Apple rejects apps that "financially punish users for personal behavior." The original model—charging escalating prices to snooze—was rejected for this reason. Other developers have faced the same rejection.

## Solution

Users purchase snooze credit packs upfront. Each snooze consumes 1 credit. When credits run out, snooze is disabled—user must wake up. This is identical to consumable IAP patterns Apple approves daily (game lives, tokens, etc.).

---

## Core Business Model

### Snooze Credits

- Credits are the only currency: 1 credit = 1 snooze
- No credits remaining = snooze button triggers purchase prompt
- User can dismiss alarm without credits (hold-to-wake)

### Credit Packs (Consumable IAP)

| Pack | Price | Per-snooze cost |
|------|-------|-----------------|
| 1 credit | $0.99 | $0.99 |
| 5 credits | $4.99 | ~$1.00 |
| 10 credits | $8.99 | ~$0.90 |
| 25 credits | $19.99 | ~$0.80 |

Slight discount for bulk purchases, but kept simple.

### Free Starter Pack

- New users receive **7 free credits** on first launch
- Shown during onboarding: "Here's a week of snoozes on us"
- Enough runway to build habit, fast enough to hit "out of credits" if snooze-happy

---

## Streak Mechanics

### Display Streak (Gamification)

- Tracks consecutive successful wake-ups (no snooze)
- Only counts days where a Pay to Snooze alarm was set and dismissed
- **Pauses** on days with no alarm—doesn't break the streak
- **Resets to 0** when user snoozes
- Shown prominently: "12 day streak"

### Perfect Week (Earn Free Credits)

- Requires **7 consecutive calendar days** of waking on first alarm
- Days without alarms **do count against you**—progress resets
- Rolling window: can start any day (not tied to Mon-Sun)
- Completing a Perfect Week earns **1 free credit**
- Progress shown: "Perfect Week: 5/7 days"

### Example Scenarios

| User Type | Display Streak | Earns Free Credits? |
|-----------|---------------|---------------------|
| Weekday warrior (Mon-Fri only) | Grows to 20+ | Never (gaps on weekends) |
| Committed daily user | Grows high | Yes, ~4/month |
| Frequent snoozer | Resets often | Rarely |

---

## Alarm & Snooze Behavior

### When Alarm Fires

- Full-screen alarm UI (via AlarmKit)
- Show current credit balance: "3 credits remaining"
- "Snooze" button always visible
- "Hold to Wake Up" button

### Snooze Action (Has Credits)

- Deducts 1 credit
- Schedules +9 minute alarm
- Resets both streak counters to 0

### Snooze Action (No Credits)

- Modal appears: "Out of snoozes!"
- Shows: "Buy 1 credit for $0.99?"
- Two buttons: **"Buy & Snooze"** / **"Just Wake Up"**
- Buy & Snooze: triggers IAP, on success snooze activates
- Just Wake Up: dismisses modal, returns to alarm screen

### Dismiss Action (Hold to Wake)

- Requires 3-second hold (prevents accidental dismiss)
- Advances Perfect Week progress (if consecutive day)
- Increments display streak
- No credit cost

---

## UI & Screens

### Tab Bar (3 tabs)

| Tab | Name | Purpose |
|-----|------|---------|
| 1 | Alarms | Alarm list, create/edit |
| 2 | Streaks | Display streak, Perfect Week progress, stats |
| 3 | Credits | Balance, buy packs, purchase history |

### Alarms Tab

- List of alarms with toggle to enable/disable
- Credit balance shown in header: "5 credits"
- Tap alarm to edit, swipe to delete
- FAB or "+" to create new alarm

### Streaks Tab

- Display streak prominently: "12 days"
- Perfect Week progress: "5/7 days, 1 free credit"
- Calendar view: successful days (green), snoozes (red), no alarm (grey)
- Monthly stats: "This month: 23 wake-ups, 4 snoozes"

### Credits Tab

- Current balance (large): "5 credits"
- Credit pack purchase options (4 tiers)
- "Earned credits" count (from Perfect Weeks)
- Purchase history (minimal)

### Ringing Screen

- Time displayed large
- Alarm label
- Credit balance: "3 credits remaining" or "Out of credits!"
- Snooze button
- Hold-to-wake button
- Out of credits + snooze tap → purchase modal

---

## Data Model

### Core Types

```typescript
interface Alarm {
  id: string;
  time: string;              // "HH:MM"
  label: string;
  enabled: boolean;
  daysOfWeek: number[];      // 0-6 (Sun-Sat), empty = one-time
}

interface UserCredits {
  balance: number;           // Current credits
  earnedTotal: number;       // Lifetime earned from Perfect Weeks
  purchasedTotal: number;    // Lifetime purchased
}

interface StreakState {
  displayStreak: number;     // Consecutive wake-ups (pauses on off-days)
  perfectWeekProgress: number; // 0-7, resets on miss or snooze
  perfectWeekStartDate: string | null; // ISO date of day 1
  lastSuccessDate: string | null; // For tracking consecutive calendar days
}

interface WakeEvent {
  id: string;
  alarmId: string;
  date: string;              // "YYYY-MM-DD"
  result: 'woke' | 'snoozed';
  snoozeCount: number;       // Times snoozed before waking
  creditsUsed: number;
}
```

### Zustand Stores

| Store | Persisted | Purpose |
|-------|-----------|---------|
| `useAlarmsStore` | Yes | Alarm CRUD |
| `useCreditsStore` | Yes | Balance, purchase tracking |
| `useStreakStore` | Yes | Both streak counters |
| `useHistoryStore` | Yes | Wake events for calendar view |

---

## Onboarding

### First Launch Flow

1. **Welcome Screen**
   - App name/logo
   - Tagline: "The alarm app that makes snoozing a choice"
   - "Get Started" button

2. **How It Works**
   - "Snoozing costs credits"
   - "No credits? No snooze. Time to wake up!"
   - "Build streaks. Earn free credits."

3. **Free Credits Gift**
   - "Here's 7 free credits to get started"
   - Animation of credits being added
   - "That's a week of snoozes (if you only hit it once!)"

4. **Create First Alarm**
   - Prompt to set up first alarm
   - Pre-filled default (next weekday, 7:00 AM)

5. **Notification Permission**
   - Request permission
   - Explain: "So your alarms actually wake you up"

### Post-Onboarding

- Drop into Alarms tab with first alarm created
- Mark onboarding complete
- Never show again

---

## Changes from Current Implementation

### Removed

- Punishment tiers (easy/medium/hard)
- Escalating price per snooze
- "Shame Report" branding
- Per-snooze IAP at varying prices

### Modified

- Ringing screen: credit-based instead of price-based
- Settings tab → Credits tab
- Shame tab → Streaks tab
- IAP products: 8 price tiers → 4 credit packs

### Added

- Credit balance system
- Display streak tracking
- Perfect Week mechanic
- Free starter credits
- "Out of credits" purchase prompt
- Calendar view of wake history

### Unchanged

- AlarmKit integration
- Hold-to-wake dismiss mechanic
- Alarm CRUD
- Core file structure (expo-router tabs)
- Basic alarm data model

---

## App Store Positioning & Compliance

### Framing

- Category: Health & Fitness or Lifestyle
- Tagline: "The alarm app that rewards waking up"
- Description focus: "Build streaks, earn credits, master your mornings"
- No mention of "punishment," "penalty," or "pay to snooze"

### Why This Should Pass Review

| Concern | Original Model | Credit Model |
|---------|---------------|--------------|
| Penalty for behavior | Charging to snooze | Consumable runs out |
| IAP pattern | Unusual | Standard (buy tokens) |
| User choice | Pay or suffer | Resource management |
| Comparable apps | None approved | Candy Crush, Duolingo |

### Compliance Points

1. **Consumable IAP** - Identical to game lives/tokens
2. **No automatic charges** - User explicitly confirms purchases
3. **App functions without purchase** - Alarm works, snooze is optional
4. **Positive framing** - Rewards for waking up, not penalties

### Remaining Risks

- Reviewer interpretation varies—framing matters
- If rejected, appeal with comparison to game mechanics
- Avoid "shame" or "punishment" language in metadata

### App Name Consideration

"Pay to Snooze" may trigger review flags. Alternatives:
- Snooze Credits
- Wake & Earn
- Morning Streak

---

## Implementation Notes

This design requires a separate branch from the current "punishment model" implementation. The current version on `main` should be submitted as-is to test App Store response, while this credit-based model is developed in parallel.
