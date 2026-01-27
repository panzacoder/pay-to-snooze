import { NativeModule, requireNativeModule } from 'expo-modules-core';

interface AlarmKitModule extends NativeModule {
  requestAuthorization(): Promise<boolean>;
  getAuthorizationState(): Promise<'notDetermined' | 'authorized' | 'denied' | 'unknown'>;
  scheduleAlarm(id: string, hour: number, minute: number, label: string, weekdays?: number[]): Promise<void>;
  scheduleSnooze(id: string, durationMinutes: number, label: string): Promise<void>;
  cancelAlarm(id: string): Promise<void>;
  cancelAllAlarms(): Promise<void>;
}

const AlarmKit = requireNativeModule<AlarmKitModule>('AlarmKit');

export async function requestAuthorization(): Promise<boolean> {
  return AlarmKit.requestAuthorization();
}

export async function getAuthorizationState(): Promise<string> {
  return AlarmKit.getAuthorizationState();
}

export async function scheduleAlarm(
  id: string,
  hour: number,
  minute: number,
  label: string,
  weekdays?: number[]
): Promise<void> {
  return AlarmKit.scheduleAlarm(id, hour, minute, label, weekdays);
}

export async function scheduleSnooze(
  id: string,
  durationMinutes: number,
  label: string
): Promise<void> {
  return AlarmKit.scheduleSnooze(id, durationMinutes, label);
}

export async function cancelAlarm(id: string): Promise<void> {
  return AlarmKit.cancelAlarm(id);
}

export async function cancelAllAlarms(): Promise<void> {
  return AlarmKit.cancelAllAlarms();
}
