import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useAlarmsStore } from '../../src/stores';
import { AlarmRow } from '../../src/components/AlarmRow';
import { requestAlarmPermission, syncAlarms } from '../../src/services/alarms';

export default function AlarmsScreen() {
  const router = useRouter();
  const { alarms, toggleAlarm } = useAlarmsStore();

  useEffect(() => {
    const setup = async () => {
      const granted = await requestAlarmPermission();
      if (granted) {
        await syncAlarms(alarms);
      }
    };
    setup();
  }, []);

  useEffect(() => {
    syncAlarms(alarms.filter((a) => a.enabled));
  }, [alarms]);

  const handleAddAlarm = () => {
    router.push('/alarm/new');
  };

  const handleEditAlarm = (id: string) => {
    router.push(`/alarm/${id}`);
  };

  return (
    <View style={styles.container}>
      {alarms.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>💤</Text>
          <Text style={styles.emptyTitle}>No Alarms Yet</Text>
          <Text style={styles.emptySubtitle}>
            Add an alarm and start paying for your snoozes!
          </Text>
          <Pressable style={styles.addButton} onPress={handleAddAlarm}>
            <Text style={styles.addButtonText}>Add Alarm</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView style={styles.list}>
          {alarms.map((alarm) => (
            <AlarmRow
              key={alarm.id}
              alarm={alarm}
              onToggle={() => toggleAlarm(alarm.id)}
              onPress={() => handleEditAlarm(alarm.id)}
            />
          ))}
        </ScrollView>
      )}

      {alarms.length > 0 && (
        <Pressable style={styles.fab} onPress={handleAddAlarm}>
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      )}

      {alarms.length > 0 && (
        <Pressable
          style={[styles.fab, { bottom: 90, backgroundColor: '#FF3B30' }]}
          onPress={() => router.push(`/ringing/${alarms[0].id}`)}
        >
          <Text style={styles.fabText}>!</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  list: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF9500',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    fontSize: 32,
    color: '#000',
    fontWeight: '500',
  },
});
