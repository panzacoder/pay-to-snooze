import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Add Alarm</Text>
        <Pressable onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.pickerContainer}>
          <DateTimePicker
            value={time}
            mode="time"
            display="spinner"
            onChange={(_, selectedTime) => selectedTime && setTime(selectedTime)}
            textColor="#FFF"
            style={styles.picker}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Label</Text>
          <TextInput
            style={styles.input}
            value={label}
            onChangeText={setLabel}
            placeholder="Alarm"
            placeholderTextColor="#666"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Repeat</Text>
          <View style={styles.daysContainer}>
            {DAYS.map((day, index) => (
              <Pressable
                key={day}
                style={[styles.dayButton, selectedDays.includes(index) && styles.dayButtonSelected]}
                onPress={() => toggleDay(index)}
              >
                <Text style={[styles.dayText, selectedDays.includes(index) && styles.dayTextSelected]}>
                  {day}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  cancelText: { color: '#FF9500', fontSize: 17 },
  title: { color: '#FFF', fontSize: 17, fontWeight: '600' },
  saveText: { color: '#FF9500', fontSize: 17, fontWeight: '600' },
  content: { flex: 1 },
  pickerContainer: { alignItems: 'center', paddingVertical: 20 },
  picker: { width: '100%', height: 200 },
  section: { padding: 16 },
  sectionTitle: { color: '#8E8E93', fontSize: 13, marginBottom: 8, textTransform: 'uppercase' },
  input: {
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    padding: 12,
    color: '#FFF',
    fontSize: 17,
  },
  daysContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  dayButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1C1C1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayButtonSelected: { backgroundColor: '#FF9500' },
  dayText: { color: '#FFF', fontSize: 13 },
  dayTextSelected: { color: '#000', fontWeight: '600' },
});
