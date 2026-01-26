import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Platform,
  Alert,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import { Alarm } from './src/types';
import { 
  loadAlarms, 
  saveAlarms, 
  generateId, 
  getTimeUntilAlarm 
} from './src/utils';
import { 
  AlarmCard, 
  AlarmEditor, 
  AlarmRingingScreen, 
  StatsScreen 
} from './src/components';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowInForeground: true,
  }),
});

type Tab = 'alarms' | 'stats';

export default function App() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('alarms');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);
  const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null);

  // Demo mode - for showing the alarm screen
  const [demoMode, setDemoMode] = useState(false);

  // Load alarms on mount
  useEffect(() => {
    loadAlarms().then(setAlarms);
    setupNotifications();
  }, []);

  // Save alarms when they change
  useEffect(() => {
    if (alarms.length > 0) {
      saveAlarms(alarms);
      scheduleAllAlarms();
    }
  }, [alarms]);

  const setupNotifications = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      Alert.alert(
        'Notifications Required',
        'Please enable notifications to use alarms.',
        [{ text: 'OK' }]
      );
    }

    // Listen for notification responses
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const alarmId = response.notification.request.content.data?.alarmId as string;
      if (alarmId) {
        const alarm = alarms.find(a => a.id === alarmId);
        if (alarm) {
          setRingingAlarm(alarm);
        }
      }
    });

    // Listen for notifications received while app is foregrounded
    const foregroundSub = Notifications.addNotificationReceivedListener(notification => {
      const alarmId = notification.request.content.data?.alarmId as string;
      if (alarmId) {
        const alarm = alarms.find(a => a.id === alarmId);
        if (alarm) {
          setRingingAlarm(alarm);
        }
      }
    });

    return () => {
      subscription.remove();
      foregroundSub.remove();
    };
  };

  const scheduleAllAlarms = async () => {
    // Cancel all existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();

    // Schedule enabled alarms
    for (const alarm of alarms.filter(a => a.enabled)) {
      await scheduleAlarm(alarm);
    }
  };

  const scheduleAlarm = async (alarm: Alarm) => {
    const timeUntil = getTimeUntilAlarm(alarm.time);
    const triggerDate = new Date(Date.now() + timeUntil);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Wake Up!',
        body: alarm.label || 'Time to get up! 💰',
        sound: true,
        data: { alarmId: alarm.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
  };

  const handleAddAlarm = () => {
    setEditingAlarm(null);
    setEditorVisible(true);
  };

  const handleEditAlarm = (alarm: Alarm) => {
    setEditingAlarm(alarm);
    setEditorVisible(true);
  };

  const handleSaveAlarm = (alarm: Alarm) => {
    setAlarms(prev => {
      const index = prev.findIndex(a => a.id === alarm.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = alarm;
        return updated;
      }
      return [...prev, alarm];
    });
    setEditorVisible(false);
    setEditingAlarm(null);
  };

  const handleDeleteAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
    setEditorVisible(false);
    setEditingAlarm(null);
  };

  const handleToggleAlarm = (id: string, enabled: boolean) => {
    setAlarms(prev => prev.map(a => 
      a.id === id ? { ...a, enabled } : a
    ));
  };

  const handleDismissAlarm = () => {
    setRingingAlarm(null);
    setDemoMode(false);
  };

  const handleSnoozeAlarm = async () => {
    if (ringingAlarm) {
      // Schedule another alarm in 9 minutes
      const snoozeTime = new Date(Date.now() + 9 * 60 * 1000);
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Snooze Over!',
          body: `${ringingAlarm.label || 'Alarm'} - Time to ACTUALLY wake up! 💰`,
          sound: true,
          data: { alarmId: ringingAlarm.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: snoozeTime,
        },
      });
    }
    setRingingAlarm(null);
    setDemoMode(false);
  };

  // For demo purposes - trigger alarm screen
  const triggerDemoAlarm = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (alarms.length > 0) {
      setRingingAlarm(alarms[0]);
    } else {
      // Create a demo alarm
      const demoAlarm: Alarm = {
        id: 'demo',
        time: new Date().getHours().toString().padStart(2, '0') + ':' + 
              new Date().getMinutes().toString().padStart(2, '0'),
        label: 'Demo Alarm',
        enabled: true,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        snoozePrice: 10,
        priceEscalation: 1.5,
      };
      setRingingAlarm(demoAlarm);
    }
    setDemoMode(true);
  };

  // Show alarm ringing screen
  if (ringingAlarm) {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <AlarmRingingScreen
          alarm={ringingAlarm}
          onDismiss={handleDismissAlarm}
          onSnooze={handleSnoozeAlarm}
        />
      </>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {activeTab === 'alarms' ? 'Alarms' : 'Stats'}
        </Text>
        {activeTab === 'alarms' && (
          <TouchableOpacity onPress={handleAddAlarm} style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {activeTab === 'alarms' ? (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {alarms.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💤</Text>
              <Text style={styles.emptyTitle}>No Alarms Yet</Text>
              <Text style={styles.emptySubtitle}>
                Add an alarm and start paying for your snoozes!
              </Text>
            </View>
          ) : (
            alarms.map(alarm => (
              <AlarmCard
                key={alarm.id}
                alarm={alarm}
                onToggle={handleToggleAlarm}
                onPress={() => handleEditAlarm(alarm)}
              />
            ))
          )}

          {/* Demo Button */}
          <TouchableOpacity 
            style={styles.demoButton}
            onPress={triggerDemoAlarm}
          >
            <Text style={styles.demoButtonText}>🔔 Test Alarm Screen</Text>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      ) : (
        <StatsScreen />
      )}

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => { setActiveTab('alarms'); Haptics.selectionAsync(); }}
        >
          <Text style={styles.tabIcon}>⏰</Text>
          <Text style={[styles.tabLabel, activeTab === 'alarms' && styles.tabLabelActive]}>
            Alarms
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => { setActiveTab('stats'); Haptics.selectionAsync(); }}
        >
          <Text style={styles.tabIcon}>📊</Text>
          <Text style={[styles.tabLabel, activeTab === 'stats' && styles.tabLabelActive]}>
            Shame Report
          </Text>
        </TouchableOpacity>
      </View>

      {/* Alarm Editor */}
      <AlarmEditor
        visible={editorVisible}
        alarm={editingAlarm}
        onSave={handleSaveAlarm}
        onDelete={handleDeleteAlarm}
        onCancel={() => { setEditorVisible(false); setEditingAlarm(null); }}
      />
    </SafeAreaView>
  );
}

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
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: '#FFF',
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF9500',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 24,
    fontWeight: '500',
    color: '#000',
    marginTop: -2,
  },
  content: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 100,
    paddingHorizontal: 40,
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
    lineHeight: 22,
  },
  demoButton: {
    backgroundColor: 'rgba(255, 149, 0, 0.15)',
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  demoButtonText: {
    color: '#FF9500',
    fontSize: 16,
    fontWeight: '600',
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#333',
    backgroundColor: '#0A0A0A',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#FF9500',
  },
});
