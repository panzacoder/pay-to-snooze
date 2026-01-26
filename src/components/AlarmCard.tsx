import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Alarm } from '../types';
import { formatTime, parseTime, getDayName, formatCurrency } from '../utils';

interface AlarmCardProps {
  alarm: Alarm;
  onToggle: (id: string, enabled: boolean) => void;
  onPress: () => void;
}

export const AlarmCard: React.FC<AlarmCardProps> = ({
  alarm,
  onToggle,
  onPress,
}) => {
  const { hours, minutes } = parseTime(alarm.time);
  const timeString = formatTime(hours, minutes);

  const handleToggle = async (value: boolean) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(alarm.id, value);
  };

  const daysText = alarm.daysOfWeek.length === 7
    ? 'Every day'
    : alarm.daysOfWeek.length === 0
      ? 'Never'
      : alarm.daysOfWeek.map(d => getDayName(d)).join(', ');

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftContent}>
        <Text style={[styles.time, !alarm.enabled && styles.disabled]}>
          {timeString}
        </Text>
        <Text style={[styles.label, !alarm.enabled && styles.disabled]}>
          {alarm.label || 'Alarm'}
        </Text>
        <View style={styles.detailsRow}>
          <Text style={[styles.days, !alarm.enabled && styles.disabled]}>
            {daysText}
          </Text>
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>{formatCurrency(alarm.snoozePrice)}</Text>
          </View>
        </View>
      </View>
      
      <Switch
        value={alarm.enabled}
        onValueChange={handleToggle}
        trackColor={{ false: '#39393D', true: '#34C759' }}
        thumbColor="#FFF"
        ios_backgroundColor="#39393D"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1C1C1E',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
  },
  leftContent: {
    flex: 1,
  },
  time: {
    fontSize: 42,
    fontWeight: '300',
    color: '#FFF',
    letterSpacing: -1,
  },
  label: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  days: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
  },
  priceBadge: {
    backgroundColor: 'rgba(255, 149, 0, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  priceText: {
    fontSize: 12,
    color: '#FF9500',
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.4,
  },
});
