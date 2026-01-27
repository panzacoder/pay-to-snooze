import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAlarmsStore, useSnoozeStore, useSettingsStore } from '../../src/stores';
import { getSnoozePrice, formatPrice, getIAPProductId } from '../../src/utils/pricing';
import { HoldToWakeButton } from '../../src/components/HoldToWakeButton';
import { usePurchases } from '../../src/hooks';
import { scheduleSnooze } from '../../src/services/alarms';

export default function RingingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { alarms } = useAlarmsStore();
  const { getSnoozeCount, incrementSnooze, resetIfNewDay } = useSnoozeStore();
  const { punishmentTier } = useSettingsStore();
  const { isReady: iapReady, isPurchasing: iapPurchasing, purchase, error: iapError } = usePurchases();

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
    if (isPurchasing || iapPurchasing) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (currentPrice === 0) {
      // Free snooze
      incrementSnooze(id, 0, punishmentTier);
      await scheduleSnooze(id, alarm?.label || 'Alarm');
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
        await scheduleSnooze(id, alarm?.label || 'Alarm');
        router.back();
      }
    } catch (e) {
      console.error('Purchase failed:', e);
    } finally {
      setIsPurchasing(false);
    }
  };

  const isLoading = isPurchasing || iapPurchasing;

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
          style={[styles.snoozeButton, isLoading && styles.snoozeButtonDisabled]}
          onPress={handleSnooze}
          disabled={isLoading}
        >
          <Text style={styles.appleIcon}></Text>
          <Text style={styles.snoozeButtonText}>
            {isLoading ? 'Processing...' : 'Pay to Snooze'}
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
