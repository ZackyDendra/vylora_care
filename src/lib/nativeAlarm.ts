import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const CHANNEL_ID = 'vylora_medication_alarm_v1';

export interface SchedulableMedication {
  id: string;
  medicine_name: string;
  dosage?: string;
  reminder_time: string;
  is_taken_today?: boolean;
}

// Mengubah kombinasi string ID + jam menjadi integer 32-bit positif yang stabil
export function buildAlarmNotificationId(medId: string, hhmm: string): number {
  const input = `${medId}_${hhmm}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const positive = Math.abs(hash) % 2147483646;
  return positive === 0 ? 1 : positive;
}

export async function initMedicationAlarmChannel(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  const perm = await LocalNotifications.requestPermissions();
  if (perm.display !== 'granted') {
    return false;
  }

  if (Capacitor.getPlatform() === 'android') {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Alarm Pengingat Obat',
      description: 'Notifikasi suara untuk jadwal minum obat harian',
      importance: 5,
      visibility: 1,
      sound: 'alarm_obat.wav',
      vibration: true,
    });
  }

  return true;
}

export async function scheduleMedicationAlarm(params: {
  id: number;
  medicationName: string;
  dosage?: string;
  hour: number;
  minute: number;
}): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  const ready = await initMedicationAlarmChannel();
  if (!ready) return;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: params.id,
        title: `Waktunya Minum Obat: ${params.medicationName}`,
        body: params.dosage
          ? `Dosis: ${params.dosage}. Segera minum sesuai jadwal ya!`
          : 'Jangan lupa minum obat sesuai jadwalmu hari ini.',
        channelId: CHANNEL_ID,
        sound: 'alarm_obat.wav',
        schedule: {
          on: {
            hour: params.hour,
            minute: params.minute,
          },
          repeats: true,
          allowWhileIdle: true,
        },
      },
    ],
  });
}

export async function cancelMedicationAlarm(id: number): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.cancel({ notifications: [{ id }] });
}

// Sinkronkan seluruh daftar obat ke alarm native Android
export async function syncMedicationAlarms(
  medications: SchedulableMedication[]
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  const ready = await initMedicationAlarmChannel();
  if (!ready) return;

  for (const med of medications) {
    const times = med.reminder_time
      .split(',')
      .map((t) => t.trim().slice(0, 5))
      .filter((t) => /^\d{2}:\d{2}$/.test(t));

    for (const hhmm of times) {
      const notifId = buildAlarmNotificationId(med.id, hhmm);

      if (med.is_taken_today) {
        await cancelMedicationAlarm(notifId);
        continue;
      }

      const [hourStr, minuteStr] = hhmm.split(':');
      const hour = Number(hourStr);
      const minute = Number(minuteStr);

      if (
        Number.isInteger(hour) &&
        Number.isInteger(minute) &&
        hour >= 0 &&
        hour <= 23 &&
        minute >= 0 &&
        minute <= 59
      ) {
        await scheduleMedicationAlarm({
          id: notifId,
          medicationName: med.medicine_name,
          dosage: med.dosage,
          hour,
          minute,
        });
      }
    }
  }
}