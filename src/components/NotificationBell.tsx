'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Bell, X, Volume2, AlarmClock, RotateCcw, Smartphone } from 'lucide-react';
import {
  getRecordedActivities,
  ACTIVITY_EVENT_NAME,
  type RecordedActivity,
} from '@/lib/activityLog';
import {
  getActiveAlarmDeviceId,
  getAlarmDeviceId,
  setActiveAlarmDeviceId,
  startAlarmLoop,
  stopAlarmLoop,
  unlockAlarmAudio,
} from '@/lib/alarmSound';
import AlarmMascot3D, { type MascotMood } from '@/components/AlarmMascot3D';

interface MedicationItem {
  id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  reminder_time?: string | null;
  is_taken_today?: boolean | null;
  created_at?: string | null;
}

interface WaterLogItem {
  id: string;
  amount_ml: number;
  logged_at?: string | null;
}

interface UrinaryLogItem {
  id: string;
  log_time: string;
  pain_during_urination?: boolean | null;
  incomplete_emptying?: boolean | null;
  cloudy_or_bloody?: boolean | null;
  created_at?: string | null;
}

interface WomensHealthLogItem {
  id: string;
  color: string;
  texture: string;
  amount: string;
  odor: string;
  has_itching?: boolean | null;
  has_irritation?: boolean | null;
  has_pain?: boolean | null;
  created_at?: string | null;
}

interface HistoryPayload {
  medications: MedicationItem[];
  water_logs: WaterLogItem[];
  urinary_logs: UrinaryLogItem[];
  womens_health_logs: WomensHealthLogItem[];
}

function normalizeTimeHHMM(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace('.', ':');
  const match = cleaned.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hh = match[1].padStart(2, '0');
  const mm = match[2].padStart(2, '0');
  return `${hh}:${mm}`;
}

function addMinutesHHMM(hhmm: string, addMins: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const total = (Number(hStr) * 60 + Number(mStr) + addMins + 1440) % 1440;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getMedOwnerKey(medId: string): string {
  return `vylora_med_owner_${medId}`;
}

function readMedOwner(medId: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(getMedOwnerKey(medId));
  } catch {
    return null;
  }
}

function writeMedOwner(medId: string, deviceId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getMedOwnerKey(medId), deviceId);
  } catch {
    // Abaikan jika storage diblokir
  }
}

async function ensureNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const result = await Notification.requestPermission();
    return result === 'granted';
  } catch {
    return false;
  }
}

function triggerBrowserNotification(title: string, body: string, tag: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    const notif = new Notification(title, {
      body,
      tag,
      requireInteraction: true,
    });
    notif.onclick = () => {
      try {
        window.focus();
      } catch {}
      notif.close();
    };
  } catch {
    // Abaikan jika browser memblokir notifikasi
  }
}

export default function NotificationBell() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<HistoryPayload | null>(null);
  const [recordedActivities, setRecordedActivities] = useState<RecordedActivity[]>([]);
  const [dismissedKeys, setDismissedKeys] = useState<string[]>([]);
  const [addingWater, setAddingWater] = useState(false);
  const [alarmMed, setAlarmMed] = useState<MedicationItem | null>(null);
  const [mascotMood, setMascotMood] = useState<MascotMood>('alarm');
  const [closingAlarm, setClosingAlarm] = useState(false);
  const [snoozeMap, setSnoozeMap] = useState<Record<string, string>>({});
  const [triggeredSlots, setTriggeredSlots] = useState<string[]>([]);
  const [, setKnownMedIds] = useState<string[] | null>(null);
  const [boundNotice, setBoundNotice] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setRecordedActivities(getRecordedActivities());
  }, []);

  useEffect(() => {
    const syncActivities = () => {
      setRecordedActivities(getRecordedActivities());
    };
    window.addEventListener(ACTIVITY_EVENT_NAME, syncActivities);
    window.addEventListener('storage', syncActivities);
    return () => {
      window.removeEventListener(ACTIVITY_EVENT_NAME, syncActivities);
      window.removeEventListener('storage', syncActivities);
    };
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch(`/api/history?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as HistoryPayload;
      setData(json);

      const myDeviceId = getAlarmDeviceId();
      const currentIds = (json.medications || []).map((m) => m.id);

      setKnownMedIds((prev) => {
        if (prev === null) {
          for (const med of json.medications || []) {
            if (!readMedOwner(med.id) && !getActiveAlarmDeviceId()) {
              writeMedOwner(med.id, myDeviceId);
            }
          }
          return currentIds;
        }

        const newlyAdded = (json.medications || []).filter((m) => !prev.includes(m.id));
        if (newlyAdded.length > 0) {
          const newest = newlyAdded[0];
          writeMedOwner(newest.id, myDeviceId);
          setActiveAlarmDeviceId(myDeviceId);

          const jamText = normalizeTimeHHMM(newest.reminder_time) || newest.reminder_time || '';
          triggerBrowserNotification(
            'Pengingat Obat Tersimpan',
            `${newest.medicine_name} (${newest.dosage})${jamText ? ` • Jam ${jamText}` : ''}`,
            `med-setup-${newest.id}`
          );
        }
        return currentIds;
      });
    } catch {
      // Abaikan error jaringan sementara
    }
  }, []);

  useEffect(() => {
    loadHistory();
    const timer = setInterval(loadHistory, 10000);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        loadHistory();
        setRecordedActivities(getRecordedActivities());
        if (alarmMed && !closingAlarm) {
          startAlarmLoop(1600);
        }
      }
    };

    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      stopAlarmLoop();
    };
  }, [loadHistory, alarmMed, closingAlarm]);

  useEffect(() => {
    if (!data?.medications?.length) return;

    const myDeviceId = getAlarmDeviceId();

    const checkSchedule = () => {
      const nowDate = new Date();
      const hh = String(nowDate.getHours()).padStart(2, '0');
      const mm = String(nowDate.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const dayKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;

      for (const med of data.medications) {
        if (med.is_taken_today) continue;

        const ownerDeviceId = readMedOwner(med.id) || getActiveAlarmDeviceId();
        if (ownerDeviceId && ownerDeviceId !== myDeviceId) {
          continue;
        }

        const targetHHMM = snoozeMap[med.id] || normalizeTimeHHMM(med.reminder_time);
        if (!targetHHMM) continue;

        const slotKey = `${dayKey}-${med.id}-${targetHHMM}`;
        if (targetHHMM === currentHHMM && !triggeredSlots.includes(slotKey)) {
          const activeItem = { ...med, reminder_time: targetHHMM };
          setTriggeredSlots((prev) => [...prev, slotKey]);
          setMascotMood('alarm');
          setClosingAlarm(false);
          setOpen(false);
          setAlarmMed(activeItem);
          try {
            window.focus();
          } catch {}
          startAlarmLoop(1600);
          triggerBrowserNotification(
            `ALARM OBAT (${targetHHMM})`,
            `Waktunya minum ${med.medicine_name} (${med.dosage}) — ketuk untuk membuka & mematikan alarm.`,
            `med-alarm-${slotKey}`
          );
          break;
        }
      }
    };

    checkSchedule();
    const alarmTimer = setInterval(checkSchedule, 1200);
    return () => clearInterval(alarmTimer);
  }, [data, snoozeMap, triggeredSlots]);

  const handleBindAlarmToThisDevice = async () => {
    await unlockAlarmAudio();
    await ensureNotificationPermission();
    const myDeviceId = getAlarmDeviceId();
    setActiveAlarmDeviceId(myDeviceId);

    for (const med of data?.medications || []) {
      writeMedOwner(med.id, myDeviceId);
    }

    setBoundNotice('Alarm & audio aktif khusus di perangkat ini.');
    setTimeout(() => setBoundNotice(null), 3500);
  };

  const handleStopAlarm = () => {
    stopAlarmLoop();
    setMascotMood('stopped');
    setClosingAlarm(true);
    setTimeout(() => {
      setAlarmMed(null);
      setClosingAlarm(false);
      setMascotMood('alarm');
    }, 650);
  };

  const handleSnoozeAlarm = () => {
    if (!alarmMed) return;
    unlockAlarmAudio().catch(() => {});
    const baseTime = normalizeTimeHHMM(alarmMed.reminder_time) || new Date().toTimeString().slice(0, 5);
    const nextTime = addMinutesHHMM(baseTime, 5);
    setSnoozeMap((prev) => ({ ...prev, [alarmMed.id]: nextTime }));
    stopAlarmLoop();
    setMascotMood('snoozed');
    setClosingAlarm(true);