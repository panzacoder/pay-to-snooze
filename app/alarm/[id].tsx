import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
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
        <Text style={styles.errorText}>Alarm not found</Text>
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
    updateAlarm(id, { time: `${hours}:${minutes}`, label, daysOfWeek: selectedDays });
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete Alarm', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteAlarm(id); router.back(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Edit Alarm</Text>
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

        <Pressable style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteText}>Delete Alarm</Text>
        </Pressable>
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
  deleteButton: {
    margin: 16,
    padding: 16,
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteText: { color: '#FF3B30', fontSize: 17 },
  errorText: { color: '#FFF', fontSize: 18, textAlign: 'center', marginTop: 100 },
});
