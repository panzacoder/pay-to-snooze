# 💸 Pay to Snooze

**The alarm app that makes you pay for your sleep sins.**

An iOS alarm app where snoozing costs real money (simulated). Based on the viral tweet idea - because sometimes you need financial incentives to get out of bed.

![Pay to Snooze Concept](https://i.imgur.com/example.png)

## Features

### 🔔 Smart Alarms
- Set multiple alarms with custom labels
- Choose which days each alarm repeats
- iOS-style dark mode UI

### 💰 Pay to Snooze
- Set your snooze price ($1 - $100)
- **Price escalation** - each consecutive snooze costs more!
  - Example: $10 → $15 → $22.50 → $33.75...
- Mock Apple Pay sheet for realistic experience

### 😤 Hold to Wake Up
- The free option requires **holding for 3 seconds**
- Prevents accidental dismissals
- Haptic feedback during hold

### 📊 Shame Report
- Track total money "spent" on snoozing
- Weekly spending chart
- Fun comparisons (what else could you buy?)
- Shame levels with emoji progression

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Expo Go app on your phone

### Installation

```bash
# Navigate to project directory
cd pay-to-snooze

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running on Device

1. Install **Expo Go** from the App Store
2. Scan the QR code from the terminal
3. Grant notification permissions when prompted

### Running on Simulator

Press `i` in the terminal to open iOS Simulator.

## Project Structure

```
pay-to-snooze/
├── App.tsx                    # Main app entry point
├── src/
│   ├── components/
│   │   ├── AlarmCard.tsx      # Individual alarm display
│   │   ├── AlarmEditor.tsx    # Add/edit alarm modal
│   │   ├── AlarmRingingScreen.tsx  # Full-screen alarm UI
│   │   ├── ApplePaySheet.tsx  # Mock Apple Pay interface
│   │   └── StatsScreen.tsx    # Shame report dashboard
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   └── utils/
│       └── index.ts           # Storage & helper functions
├── app.json                   # Expo configuration
└── package.json
```

## How It Works

### Alarm Scheduling
Uses `expo-notifications` to schedule local notifications. When the notification fires, the app opens the full-screen alarm UI.

### Payment Simulation
The "Apple Pay" sheet is a mock UI - no real payments are processed. The snooze records are stored locally using AsyncStorage.

### Price Escalation
Each snooze multiplies the price:
```
price = basePrice × (escalationMultiplier ^ snoozeCount)
```

## Technical Notes

### iOS Limitations
- iOS doesn't allow true background alarms like the native Clock app
- This app uses local notifications which can play sound for ~30 seconds
- For production, you'd want to implement a background audio approach

### Real Payments (Future)
To implement real payments, you would need:
1. Apple Developer Program membership
2. Apple Pay merchant account
3. Backend server for payment processing
4. `@stripe/stripe-react-native` integration

## Building for Production

```bash
# Build for iOS
npx expo build:ios

# Build for Android
npx expo build:android

# Or use EAS Build
npx eas build --platform ios
```

## Credits

Based on the viral tweet by [@Karim_RC](https://twitter.com/Karim_RC):
> "Random app idea: Alarm app but you have to pay to Snooze."

## License

MIT - Feel free to make this a real app and take my money! 💸
