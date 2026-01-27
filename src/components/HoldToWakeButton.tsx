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
