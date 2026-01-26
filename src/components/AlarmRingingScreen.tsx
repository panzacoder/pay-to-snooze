import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Alarm } from '../types';
import { formatTime, parseTime, formatCurrency, saveSnoozeRecord, generateId } from '../utils';
import { ApplePaySheet } from './ApplePaySheet';

interface AlarmRingingScreenProps {
  alarm: Alarm;
  onDismiss: () => void;
  onSnooze: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const AlarmRingingScreen: React.FC<AlarmRingingScreenProps> = ({
  alarm,
  onDismiss,
  onSnooze,
}) => {
  const [showPaySheet, setShowPaySheet] = useState(false);
  const [snoozeCount, setSnoozeCount] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const holdInterval = useRef<NodeJS.Timeout | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const currentPrice = alarm.snoozePrice * Math.pow(alarm.priceEscalation, snoozeCount);

  // Pulsing animation for the time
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

    // Shake animation
    const shake = Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
      ])
    );
    shake.start();

    // Haptic feedback loop
    const hapticInterval = setInterval(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 1000);

    return () => {
      pulse.stop();
      shake.stop();
      clearInterval(hapticInterval);
    };
  }, []);

  const handleSnoozePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowPaySheet(true);
  };

  const handlePayConfirm = async () => {
    setShowPaySheet(false);
    
    // Record the snooze
    await saveSnoozeRecord({
      id: generateId(),
      alarmId: alarm.id,
      date: new Date().toISOString(),
      amount: currentPrice,
      snoozeCount: snoozeCount + 1,
    });

    setSnoozeCount(prev => prev + 1);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSnooze();
  };

  const handlePayCancel = () => {
    setShowPaySheet(false);
  };

  const startHold = () => {
    setIsHolding(true);
    setHoldProgress(0);
    
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start();

    let progress = 0;
    holdInterval.current = setInterval(async () => {
      progress += 1/30; // 30 updates per second, 3 seconds total = 90 updates
      setHoldProgress(progress);
      
      if (progress >= 1) {
        clearInterval(holdInterval.current!);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onDismiss();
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
    setHoldProgress(0);
    progressAnim.setValue(0);
  };

  const { hours, minutes } = parseTime(alarm.time);
  const timeString = formatTime(hours, minutes);

  return (
    <View style={styles.container}>
      {/* Background gradient effect */}
      <View style={styles.gradientOverlay} />
      
      {/* Main content */}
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
          {timeString}
        </Animated.Text>
        
        <Text style={styles.label}>{alarm.label || 'Alarm'}</Text>
        
        {snoozeCount > 0 && (
          <View style={styles.shameContainer}>
            <Text style={styles.shameText}>
              You've snoozed {snoozeCount} time{snoozeCount > 1 ? 's' : ''} 💸
            </Text>
          </View>
        )}
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.snoozeButton}
          onPress={handleSnoozePress}
          activeOpacity={0.8}
        >
          <Text style={styles.appleIcon}></Text>
          <Text style={styles.snoozeButtonText}>Pay to Snooze</Text>
          <Text style={styles.priceText}>{formatCurrency(currentPrice)}</Text>
        </TouchableOpacity>

        {snoozeCount > 0 && currentPrice > alarm.snoozePrice && (
          <Text style={styles.escalationText}>
            Price increased! (×{alarm.priceEscalation.toFixed(1)} per snooze)
          </Text>
        )}

        <TouchableOpacity
          style={[styles.wakeButton, isHolding && styles.wakeButtonHolding]}
          onPressIn={startHold}
          onPressOut={endHold}
          activeOpacity={1}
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
          <Text style={styles.wakeButtonText}>
            {isHolding ? `Hold... ${Math.round(holdProgress * 100)}%` : 'Hold to Wake Up'}
          </Text>
        </TouchableOpacity>
        
        <Text style={styles.freeText}>
          (Free, but requires commitment)
        </Text>
      </View>

      <ApplePaySheet
        visible={showPaySheet}
        amount={currentPrice}
        onPay={handlePayConfirm}
        onCancel={handlePayCancel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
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
  wakeButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  wakeButtonHolding: {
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
  wakeButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '500',
  },
  freeText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
});
