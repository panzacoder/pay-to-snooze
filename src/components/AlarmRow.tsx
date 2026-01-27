import React from 'react';
import { View, Text, Switch, Pressable, StyleSheet } from 'react-native';
import { Alarm } from '../types';

interface AlarmRowProps {
  alarm: Alarm;
  onToggle: () => void;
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
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.timeContainer}>
        <Text style={[styles.time, !alarm.enabled && styles.disabled]}>{time}</Text>
        <Text style={[styles.period, !alarm.enabled && styles.disabled]}>{period}</Text>
      </View>
      <Text style={[styles.label, !alarm.enabled && styles.disabled]}>
        {alarm.label || 'Alarm'}, {formatDays(alarm.daysOfWeek)}
      </Text>
      <Switch
        value={alarm.enabled}
        onValueChange={onToggle}
        trackColor={{ false: '#333', true: '#FF9500' }}
        thumbColor="#FFF"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flex: 1,
  },
  time: {
    fontSize: 48,
    fontWeight: '200',
    color: '#FFF',
  },
  period: {
    fontSize: 24,
    fontWeight: '300',
    color: '#FFF',
    marginLeft: 4,
  },
  label: {
    fontSize: 15,
    color: '#8E8E93',
    position: 'absolute',
    bottom: 12,
    left: 16,
  },
  disabled: {
    color: '#666',
  },
});
