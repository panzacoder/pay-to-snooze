import * as AlarmKit from 'expo-alarm-kit';
import type { AuthorizationStatus } from 'expo-alarm-kit';
import { Alarm } from '../types';

export async function requestAlarmPermission(): Promise<boolean> {
  const status = await AlarmKit.requestAuthorization();
  return status === 'authorized';
}

export async function getAlarmPermissionState(): Promise<AuthorizationStatus> {
  return AlarmKit.requestAuthorization();
}

export async function scheduleAlarm(alarm: Alarm): Promise<void> {
  const [hours, minutes] = alarm.time.split(':').map(Number);

  if (alarm.daysOfWeek.length > 0) {
    // Repeating alarm - use scheduleRepeatingAlarm
    // Convert our day format (0=Sunday, 1=Monday...) to AlarmKit format (1=Sunday, 2=Monday...)
    const weekdays = alarm.daysOfWeek.map((day) => day + 1);

    await AlarmKit.scheduleRepeatingAlarm({
      id: alarm.id,
      hour: hours,
      minute: minutes,
      weekdays,
      title: alarm.label || 'Alarm',
      launchAppOnDismiss: true,
      snoozeDuration: 9 * 60, // 9 minutes in seconds
    });
  } else {
    // One-time alarm - calculate next occurrence
    const now = new Date();
    const alarmDate = new Date(now);
    alarmDate.setHours(hours, minutes, 0, 0);

    // If time has passed today, schedule for tomorrow
    if (alarmDate <= now) {
      alarmDate.setDate(alarmDate.getDate() + 1);
    }

    await AlarmKit.scheduleAlarm({
      id: alarm.id,
      date: alarmDate,
      title: alarm.label || 'Alarm',
      launchAppOnDismiss: true,
      snoozeDuration: 9 * 60, // 9 minutes in seconds
    });
  }
}

export async function scheduleSnooze(alarmId: string, label: string): Promise<void> {
  // Schedule a new alarm 9 minutes from now
  const snoozeId = `${alarmId}-snooze-${Date.now()}`;
  const snoozeDate = new Date(Date.now() + 9 * 60 * 1000); // 9 minutes from now

  await AlarmKit.scheduleAlarm({
    id: snoozeId,
    date: snoozeDate,
    title: `${label} (Snooze)`,
    launchAppOnDismiss: true,
    snoozeDuration: 9 * 60, // 9 minutes in seconds
  });
}

export async function cancelAlarm(alarmId: string): Promise<void> {
  await AlarmKit.cancelAlarm(alarmId);
}

export async function syncAlarms(alarms: Alarm[]): Promise<void> {
  // Cancel all and reschedule enabled ones
  AlarmKit.clearAllAlarms();

  for (const alarm of alarms.filter((a) => a.enabled)) {
    await scheduleAlarm(alarm);
  }
}

// Re-export useful types
export type { AuthorizationStatus };
