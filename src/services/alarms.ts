import * as AlarmKit from '../../modules/alarm-kit/src';
import { Alarm } from '../types';

export async function requestAlarmPermission(): Promise<boolean> {
  return AlarmKit.requestAuthorization();
}

export async function getAlarmPermissionState(): Promise<string> {
  return AlarmKit.getAuthorizationState();
}

export async function scheduleAlarm(alarm: Alarm): Promise<void> {
  const [hours, minutes] = alarm.time.split(':').map(Number);

  await AlarmKit.scheduleAlarm(
    alarm.id,
    hours,
    minutes,
    alarm.label || 'Alarm',
    alarm.daysOfWeek.length > 0 ? alarm.daysOfWeek : undefined
  );
}

export async function scheduleSnooze(alarmId: string, label: string): Promise<void> {
  // Generate unique ID for snooze
  const snoozeId = `${alarmId}-snooze-${Date.now()}`;
  await AlarmKit.scheduleSnooze(snoozeId, 9, label);
}

export async function cancelAlarm(alarmId: string): Promise<void> {
  await AlarmKit.cancelAlarm(alarmId);
}

export async function syncAlarms(alarms: Alarm[]): Promise<void> {
  // Cancel all and reschedule enabled ones
  await AlarmKit.cancelAllAlarms();

  for (const alarm of alarms.filter((a) => a.enabled)) {
    await scheduleAlarm(alarm);
  }
}
