import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Alarm } from '../types';
import { getDayName, getFullDayName, generateId, formatCurrency } from '../utils';

interface AlarmEditorProps {
  visible: boolean;
  alarm: Alarm | null;
  onSave: (alarm: Alarm) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

const PRICES = [1, 2, 5, 10, 20, 50, 100];
const ESCALATIONS = [1, 1.5, 2, 3];

export const AlarmEditor: React.FC<AlarmEditorProps> = ({
  visible,
  alarm,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [hours, setHours] = useState(7);
  const [minutes, setMinutes] = useState(0);
  const [label, setLabel] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 2, 3, 4, 5]);
  const [snoozePrice, setSnoozePrice] = useState(10);
  const [priceEscalation, setPriceEscalation] = useState(1.5);

  useEffect(() => {
    if (alarm) {
      const [h, m] = alarm.time.split(':').map(Number);
      setHours(h);
      setMinutes(m);
      setLabel(alarm.label);
      setDaysOfWeek(alarm.daysOfWeek);
      setSnoozePrice(alarm.snoozePrice);
      setPriceEscalation(alarm.priceEscalation);
    } else {
      setHours(7);
      setMinutes(0);
      setLabel('');
      setDaysOfWeek([1, 2, 3, 4, 5]);
      setSnoozePrice(10);
      setPriceEscalation(1.5);
    }
  }, [alarm, visible]);

  const handleSave = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newAlarm: Alarm = {
      id: alarm?.id || generateId(),
      time: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
      label,
      enabled: alarm?.enabled ?? true,
      daysOfWeek,
      snoozePrice,
      priceEscalation,
    };
    onSave(newAlarm);
  };

  const handleDelete = async () => {
    if (alarm) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      onDelete(alarm.id);
    }
  };

  const toggleDay = async (day: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDaysOfWeek(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day].sort()
    );
  };

  const adjustHours = (delta: number) => {
    setHours(prev => {
      let newVal = prev + delta;
      if (newVal < 0) newVal = 23;
      if (newVal > 23) newVal = 0;
      return newVal;
    });
    Haptics.selectionAsync();
  };

  const adjustMinutes = (delta: number) => {
    setMinutes(prev => {
      let newVal = prev + delta;
      if (newVal < 0) newVal = 55;
      if (newVal > 59) newVal = 0;
      return newVal;
    });
    Haptics.selectionAsync();
  };

  const formatDisplayHour = (h: number) => {
    const hour = h % 12 || 12;
    return hour.toString();
  };

  const getPeriod = () => hours < 12 ? 'AM' : 'PM';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{alarm ? 'Edit Alarm' : 'Add Alarm'}</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Time Picker */}
          <View style={styles.timePickerContainer}>
            <View style={styles.timePicker}>
              <View style={styles.timeColumn}>
                <TouchableOpacity onPress={() => adjustHours(1)} style={styles.arrowButton}>
                  <Text style={styles.arrow}>▲</Text>
                </TouchableOpacity>
                <Text style={styles.timeDigit}>{formatDisplayHour(hours)}</Text>
                <TouchableOpacity onPress={() => adjustHours(-1)} style={styles.arrowButton}>
                  <Text style={styles.arrow}>▼</Text>
                </TouchableOpacity>
              </View>
              
              <Text style={styles.timeSeparator}>:</Text>
              
              <View style={styles.timeColumn}>
                <TouchableOpacity onPress={() => adjustMinutes(5)} style={styles.arrowButton}>
                  <Text style={styles.arrow}>▲</Text>
                </TouchableOpacity>
                <Text style={styles.timeDigit}>{minutes.toString().padStart(2, '0')}</Text>
                <TouchableOpacity onPress={() => adjustMinutes(-5)} style={styles.arrowButton}>
                  <Text style={styles.arrow}>▼</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.periodColumn}>
                <TouchableOpacity 
                  onPress={() => { setHours(h => h < 12 ? h : h - 12); Haptics.selectionAsync(); }}
                  style={[styles.periodButton, hours < 12 && styles.periodButtonActive]}
                >
                  <Text style={[styles.periodText, hours < 12 && styles.periodTextActive]}>AM</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => { setHours(h => h >= 12 ? h : h + 12); Haptics.selectionAsync(); }}
                  style={[styles.periodButton, hours >= 12 && styles.periodButtonActive]}
                >
                  <Text style={[styles.periodText, hours >= 12 && styles.periodTextActive]}>PM</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Label */}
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

          {/* Repeat Days */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Repeat</Text>
            <View style={styles.daysContainer}>
              {[0, 1, 2, 3, 4, 5, 6].map(day => (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayButton, daysOfWeek.includes(day) && styles.dayButtonActive]}
                  onPress={() => toggleDay(day)}
                >
                  <Text style={[styles.dayText, daysOfWeek.includes(day) && styles.dayTextActive]}>
                    {getDayName(day)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Snooze Price */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Snooze Price 💸</Text>
            <Text style={styles.sectionSubtitle}>How much does your sleep cost?</Text>
            <View style={styles.priceContainer}>
              {PRICES.map(price => (
                <TouchableOpacity
                  key={price}
                  style={[styles.priceButton, snoozePrice === price && styles.priceButtonActive]}
                  onPress={() => { setSnoozePrice(price); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.priceButtonText, snoozePrice === price && styles.priceButtonTextActive]}>
                    ${price}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Price Escalation */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price Escalation 📈</Text>
            <Text style={styles.sectionSubtitle}>Multiply price each snooze</Text>
            <View style={styles.priceContainer}>
              {ESCALATIONS.map(esc => (
                <TouchableOpacity
                  key={esc}
                  style={[styles.priceButton, priceEscalation === esc && styles.priceButtonActive]}
                  onPress={() => { setPriceEscalation(esc); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.priceButtonText, priceEscalation === esc && styles.priceButtonTextActive]}>
                    {esc === 1 ? 'None' : `×${esc}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {priceEscalation > 1 && (
              <Text style={styles.escalationPreview}>
                1st: {formatCurrency(snoozePrice)} → 2nd: {formatCurrency(snoozePrice * priceEscalation)} → 3rd: {formatCurrency(snoozePrice * priceEscalation * priceEscalation)}
              </Text>
            )}
          </View>

          {/* Delete Button */}
          {alarm && (
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>Delete Alarm</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 50 }} />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  cancelButton: {
    color: '#FF9500',
    fontSize: 17,
  },
  title: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
  },
  saveButton: {
    color: '#FF9500',
    fontSize: 17,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  timePickerContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeColumn: {
    alignItems: 'center',
  },
  arrowButton: {
    padding: 8,
  },
  arrow: {
    color: '#FF9500',
    fontSize: 20,
  },
  timeDigit: {
    fontSize: 64,
    fontWeight: '200',
    color: '#FFF',
    width: 80,
    textAlign: 'center',
  },
  timeSeparator: {
    fontSize: 64,
    fontWeight: '200',
    color: '#FFF',
    marginHorizontal: 4,
  },
  periodColumn: {
    marginLeft: 16,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginVertical: 4,
    backgroundColor: '#1C1C1E',
  },
  periodButtonActive: {
    backgroundColor: '#FF9500',
  },
  periodText: {
    color: '#666',
    fontSize: 18,
    fontWeight: '500',
  },
  periodTextActive: {
    color: '#000',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionSubtitle: {
    color: '#666',
    fontSize: 13,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: '#FFF',
    marginTop: 8,
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  dayButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#FF9500',
  },
  dayText: {
    color: '#666',
    fontSize: 13,
    fontWeight: '500',
  },
  dayTextActive: {
    color: '#000',
  },
  priceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  priceButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1C1C1E',
  },
  priceButtonActive: {
    backgroundColor: '#FF9500',
  },
  priceButtonText: {
    color: '#666',
    fontSize: 15,
    fontWeight: '600',
  },
  priceButtonTextActive: {
    color: '#000',
  },
  escalationPreview: {
    color: '#666',
    fontSize: 13,
    marginTop: 12,
    fontStyle: 'italic',
  },
  deleteButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  deleteButtonText: {
    color: '#FF3B30',
    fontSize: 17,
    fontWeight: '500',
  },
});
