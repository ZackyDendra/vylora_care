'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, Volume2, AlarmClock, RotateCcw, Smartphone, CheckCircle2 } from 'lucide-react';
import {
  getRecordedActivities,
  recordActivity,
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
  reminder_times?: string[] | null;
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

interface LocalMedicationReminder {
  id?: string;
  name?: string;
  medicine_name?: string;
  dosage?: string;
  frequency?: string;
  firstTime?: string;
  times?: string[];
  reminder_time?: string;
  endDate?: string;
  takenToday?: number;
  createdAt?: string;
}

const MED_REMINDERS_KEY = 'vylora_medication_reminders_v1';
const LOCAL_HISTORY_KEY = 'vylora_history_local_v1';
const HISTORY_SYNC_EVENT = 'vylora_history_updated';
const SEP = ' \u00B7 ';

function normalizeTimeHHMM(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace('.', ':');
  const match = cleaned.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function parseSlots(med: MedicationItem): string[] {
  if (Array.isArray(med.reminder_times) && med.reminder_times.length > 0) {
    return med.reminder_times
      .map((t) => normalizeTimeHHMM(t))
      .filter((t): t is string => Boolean(t));
  }
  const raw = med.reminder_time || '';
  return raw
    .split(',')
    .map((t) => normalizeTimeHHMM(t))
    .filter((t): t is string => Boolean(t));
}

function addMinutesHHMM(hhmm: string, addMins: number): string {
  const normalized = normalizeTimeHHMM(hhmm) || '08:00';
  const [hStr, mStr] = normalized.split(':');
  const total = (Number(hStr) * 60 + Number(mStr) + addMins + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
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

function appendLocalHistoryRecord(entry: {
  id: string;
  category: 'medication' | 'water' | 'urinary' | 'womens';
  title: string;
  note?: string;
  recorded_at?: string;
}) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    const next = [
      {
        id: entry.id,
        category: entry.category,
        type: entry.category,
        title: entry.title,
        note: entry.note ?? '',
        recorded_at: entry.recorded_at ?? new Date().toISOString(),
      },
      ...list.filter((row) => String(row.id ?? '') !== entry.id),
    ];
    window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(HISTORY_SYNC_EVENT));
  } catch {
    // Abaikan jika storage diblokir
  }
}

function readLocalMedicationItems(): MedicationItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MED_REMINDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalMedicationReminder[];
    if (!Array.isArray(parsed)) return [];

    return parsed.map((m, idx) => {
      const slots =
        Array.isArray(m.times) && m.times.length > 0
          ? m.times.map((t) => normalizeTimeHHMM(t)).filter((t): t is string => Boolean(t))
          : [normalizeTimeHHMM(m.firstTime ?? m.reminder_time) || '08:00'];

      const maxDose = Math.max(1, slots.length);
      return {
        id: String(m.id ?? `local-med-${idx}`),
        medicine_name: String(m.name ?? m.medicine_name ?? 'Obat'),
        dosage: String(m.dosage ?? 'Sesuai anjuran'),
        frequency: String(m.frequency ?? `${maxDose}x sehari`),
        reminder_time: slots.join(', '),
        reminder_times: slots,
        is_taken_today: Number(m.takenToday ?? 0) >= maxDose,
        created_at: m.createdAt ?? new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

function syncMedicationsToHistoryStorage(meds: MedicationItem[]) {
  if (typeof window === 'undefined') return;
  try {
    const existingRaw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as Array<Record<string, unknown>>) : [];
    const safeExisting = Array.isArray(existing) ? existing : [];

    const medEntries = meds.map((med) => {
      const slots = parseSlots(med);
      return {
        id: `med-hist-${med.id}`,
        category: 'medication',
        type: 'medication',
        title: `Jadwal Obat: ${med.medicine_name} (${med.dosage})`,
        note: `${med.frequency}${slots.length > 0 ? `${SEP}Jam ${slots.join(', ')}` : ''}`,
        recorded_at: med.created_at ?? new Date().toISOString(),
      };
    });

    const byId = new Map<string, Record<string, unknown>>();
    for (const entry of medEntries) {
      byId.set(String(entry.id), entry);
    }
    for (const entry of safeExisting) {
      const key = String(entry.id ?? '');
      if (key && !byId.has(key)) {
        byId.set(key, entry);
      }
    }

    window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(Array.from(byId.values())));
  } catch {
    // Abaikan error storage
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
  const [localMeds, setLocalMeds] = useState<MedicationItem[]>([]);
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

  const syncLocalState = useCallback(() => {
    const meds = readLocalMedicationItems();
    setLocalMeds(meds);
    syncMedicationsToHistoryStorage(meds);
    setRecordedActivities(getRecordedActivities());
  }, []);

  useEffect(() => {
    setMounted(true);
    syncLocalState();
  }, [syncLocalState]);

  useEffect(() => {
    window.addEventListener(ACTIVITY_EVENT_NAME, syncLocalState);
    window.addEventListener('storage', syncLocalState);
    return () => {
      window.removeEventListener(ACTIVITY_EVENT_NAME, syncLocalState);
      window.removeEventListener('storage', syncLocalState);
    };
  }, [syncLocalState]);

  const loadHistory = useCallback(async () => {
    const fallbackMeds = readLocalMedicationItems();
    setLocalMeds(fallbackMeds);

    try {
      const res = await fetch(`/api/history?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as HistoryPayload;
      setData(json);

      const mergedMeds =
        fallbackMeds.length > 0
          ? fallbackMeds
          : json.medications && json.medications.length > 0
            ? json.medications
            : [];
      syncMedicationsToHistoryStorage(mergedMeds);

      const myDeviceId = getAlarmDeviceId();
      const currentIds = mergedMeds.map((m) => m.id);

      setKnownMedIds((prev) => {
        if (prev === null) {
          for (const med of mergedMeds) {
            if (!readMedOwner(med.id) && !getActiveAlarmDeviceId()) {
              writeMedOwner(med.id, myDeviceId);
            }
          }
          return currentIds;
        }

        const newlyAdded = mergedMeds.filter((m) => !prev.includes(m.id));
        if (newlyAdded.length > 0) {
          const newest = newlyAdded[0];
          writeMedOwner(newest.id, myDeviceId);
          setActiveAlarmDeviceId(myDeviceId);

          const slots = parseSlots(newest);
          const jamText = slots.join(', ');
          triggerBrowserNotification(
            'Pengingat Obat Tersimpan',
            `${newest.medicine_name} (${newest.dosage})${jamText ? `${SEP}Jam ${jamText}` : ''}`,
            `med-setup-${newest.id}`
          );
        }
        return currentIds;
      });
    } catch {
      syncMedicationsToHistoryStorage(fallbackMeds);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
    const timer = setInterval(() => {
      void loadHistory();
    }, 10000);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void loadHistory();
        syncLocalState();
      }
    };

    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [loadHistory, syncLocalState]);

  const effectiveMedications: MedicationItem[] =
    localMeds.length > 0
      ? localMeds
      : data?.medications && data.medications.length > 0
        ? data.medications
        : [];

  useEffect(() => {
    if (!alarmMed || closingAlarm) {
      stopAlarmLoop();
      return;
    }

    startAlarmLoop(1600);
    return () => {
      stopAlarmLoop();
    };
  }, [alarmMed, closingAlarm]);

  useEffect(() => {
    if (!effectiveMedications.length) return;

    const myDeviceId = getAlarmDeviceId();

    const checkSchedule = () => {
      const nowDate = new Date();
      const hh = String(nowDate.getHours()).padStart(2, '0');
      const mm = String(nowDate.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const dayKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;

      for (const med of effectiveMedications) {
        if (med.is_taken_today) continue;

        const ownerDeviceId = readMedOwner(med.id) || getActiveAlarmDeviceId();
        if (ownerDeviceId && ownerDeviceId !== myDeviceId) {
          continue;
        }

        const slots = parseSlots(med);
        const snoozedSlot = snoozeMap[med.id];
        const candidateSlots = snoozedSlot ? [snoozedSlot, ...slots] : slots;

        for (const targetHHMM of candidateSlots) {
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
            triggerBrowserNotification(
              `ALARM OBAT (${targetHHMM})`,
              `Waktunya minum ${med.medicine_name} (${med.dosage})`,
              `med-alarm-${slotKey}`
            );
            return;
          }
        }
      }
    };

    checkSchedule();
    const alarmTimer = setInterval(checkSchedule, 1200);
    return () => clearInterval(alarmTimer);
  }, [effectiveMedications, snoozeMap, triggeredSlots]);

  const handleBindAlarmToThisDevice = async () => {
    await unlockAlarmAudio();
    await ensureNotificationPermission();
    const myDeviceId = getAlarmDeviceId();
    setActiveAlarmDeviceId(myDeviceId);

    for (const med of effectiveMedications) {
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

  const handleMarkTakenFromAlarm = async () => {
    if (!alarmMed) return;
    const nowIso = new Date().toISOString();
    const jamLabel = alarmMed.reminder_time || 'sekarang';
    const title = `Sudah Minum ${alarmMed.medicine_name} (${alarmMed.dosage})`;
    const detail = `Jam ${jamLabel}${SEP}${alarmMed.frequency}`;

    recordActivity({
      type: 'taken_medication',
      title,
      detail,
    });
    appendLocalHistoryRecord({
      id: `taken-${alarmMed.id}-${Date.now()}`,
      category: 'medication',
      title,
      note: detail,
      recorded_at: nowIso,
    });
    syncLocalState();

    await fetch(`/api/medications/${encodeURIComponent(alarmMed.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_taken_today: true }),
    }).catch(() => {});

    handleStopAlarm();
    void loadHistory();
  };

  const handleSnoozeAlarm = () => {
    if (!alarmMed) return;
    unlockAlarmAudio().catch(() => {});
    const baseTime =
      normalizeTimeHHMM(alarmMed.reminder_time) || new Date().toTimeString().slice(0, 5);
    const nextTime = addMinutesHHMM(baseTime, 5);
    setSnoozeMap((prev) => ({ ...prev, [alarmMed.id]: nextTime }));
    stopAlarmLoop();
    setMascotMood('snoozed');
    setClosingAlarm(true);
    triggerBrowserNotification(
      `Alarm Ditunda ke ${nextTime}`,
      `${alarmMed.medicine_name} (${alarmMed.dosage}) akan berbunyi lagi pukul ${nextTime}.`,
      `med-snooze-${alarmMed.id}-${nextTime}`
    );
    setTimeout(() => {
      setAlarmMed(null);
      setClosingAlarm(false);
      setMascotMood('alarm');
    }, 650);
  };

  const handleTestAlarm = async () => {
    await unlockAlarmAudio();
    await ensureNotificationPermission();

    const myDeviceId = getAlarmDeviceId();
    setActiveAlarmDeviceId(myDeviceId);
    if (effectiveMedications[0]?.id) {
      writeMedOwner(effectiveMedications[0].id, myDeviceId);
    }

    const nowHHMM = new Date().toTimeString().slice(0, 5);
    const sampleMed: MedicationItem = effectiveMedications[0]
      ? { ...effectiveMedications[0], reminder_time: nowHHMM }
      : {
          id: 'test-alarm',
          medicine_name: 'Amoxicillin',
          dosage: '500 mg',
          frequency: '3x sehari',
          reminder_time: nowHHMM,
        };

    setMascotMood('alarm');
    setClosingAlarm(false);
    setAlarmMed(sampleMed);
    setOpen(false);
    try {
      window.focus();
    } catch {}
    triggerBrowserNotification(
      `ALARM OBAT (${nowHHMM})`,
      `Waktunya minum ${sampleMed.medicine_name} (${sampleMed.dosage})`,
      `med-test-${Date.now()}`
    );
  };

  const handleBellClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    await unlockAlarmAudio();
    await ensureNotificationPermission();
    syncLocalState();
    void loadHistory();
    setOpen((prev) => !prev);
  };

  const handleQuickWater = async (amountMl = 250) => {
    if (addingWater) return;
    setAddingWater(true);
    try {
      const res = await fetch('/api/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount_ml: amountMl }),
      });
      if (res.ok) {
        await loadHistory();
      }
    } finally {
      setAddingWater(false);
    }
  };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const items: {
    key: string;
    tag: string;
    title: string;
    desc: string;
    cardStyle: string;
    badgeStyle: string;
    actionLabel?: string;
    onAction?: () => void;
    href?: string;
  }[] = [];

  for (const med of effectiveMedications) {
    const slots = parseSlots(med);
    const jamText = slots.length > 0 ? slots.join(', ') : med.reminder_time || '-';
    const sudahMinum = Boolean(med.is_taken_today);

    items.push({
      key: `med-schedule-${med.id}-${jamText}`,
      tag: sudahMinum ? 'Sudah Minum' : 'Jadwal Obat',
      title: `${med.medicine_name} (${med.dosage})`,
      desc: `${med.frequency}${SEP}Jam ${jamText}${SEP}${sudahMinum ? 'Selesai hari ini' : 'Aktif di Riwayat'}`,
      cardStyle: sudahMinum
        ? 'border-emerald-200/80 bg-emerald-50/70'
        : 'border-rose-200/80 bg-rose-50/70',
      badgeStyle: sudahMinum
        ? 'bg-emerald-100 text-emerald-800'
        : 'bg-rose-100 text-rose-800',
      actionLabel: 'Tes Alarm',
      onAction: () => {
        setMascotMood('alarm');
        setClosingAlarm(false);
        setOpen(false);
        setAlarmMed({
          ...med,
          reminder_time: slots[0] || normalizeTimeHHMM(med.reminder_time) || '08:00',
        });
        unlockAlarmAudio().catch(() => {});
      },
      href: '/history?tab=medication',
    });
  }

  for (const act of recordedActivities) {
    const timeLabel = act.timestamp
      ? new Date(act.timestamp).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';

    let tag = 'Sudah Minum';
    let cardStyle = 'border-emerald-200/80 bg-emerald-50/70';
    let badgeStyle = 'bg-emerald-100 text-emerald-800';
    let href = '/history?tab=medication';

    if (act.type === 'urinary_log') {
      tag = 'Pantauan BAK';
      cardStyle = 'border-purple-200/80 bg-purple-50/70';
      badgeStyle = 'bg-purple-100 text-purple-800';
      href = '/history?tab=urinary';
    }

    items.push({
      key: `activity-${act.id}`,
      tag,
      title: act.title,
      desc: `${act.detail}${timeLabel ? `${SEP}Dicatat ${timeLabel}` : ''}`,
      cardStyle,
      badgeStyle,
      href,
    });
  }

  if (data) {
    const todayWaterLogs = data.water_logs.filter((w) => {
      if (!w.logged_at) return true;
      return new Date(w.logged_at) >= todayStart;
    });
    const totalWaterToday = todayWaterLogs.reduce((sum, w) => sum + Number(w.amount_ml || 0), 0);
    const latestWater = data.water_logs[0];

    if (todayWaterLogs.length > 0 || totalWaterToday > 0) {
      const minsAgo = latestWater?.logged_at
        ? Math.max(0, Math.floor((Date.now() - new Date(latestWater.logged_at).getTime()) / 60000))
        : null;

      items.push({
        key: `water-done-${totalWaterToday}-${latestWater?.id ?? ''}`,
        tag: 'Hidrasi',
        title: `Sudah Minum: ${totalWaterToday.toLocaleString('id-ID')} ml`,
        desc:
          minsAgo !== null
            ? `Catatan terakhir ${minsAgo} menit lalu (${latestWater?.amount_ml ?? 250} ml).`
            : 'Sudah ada catatan minum air tersimpan.',
        cardStyle: 'border-sky-200/80 bg-sky-50/70',
        badgeStyle: 'bg-sky-100 text-sky-800',
        actionLabel: addingWater ? 'Menyimpan...' : '+250 ml Air',
        onAction: () => void handleQuickWater(250),
        href: '/history?tab=water',
      });
    }

    const latestUrinary = data.urinary_logs[0];
    if (latestUrinary) {
      const keluhan = [
        latestUrinary.pain_during_urination ? 'Nyeri BAK' : null,
        latestUrinary.incomplete_emptying ? 'Tidak tuntas' : null,
        latestUrinary.cloudy_or_bloody ? 'Keruh/berdarah' : null,
      ]
        .filter(Boolean)
        .join(', ');

      items.push({
        key: `urinary-done-${latestUrinary.id}`,
        tag: 'Pantauan Urin',
        title: 'Catatan BAK Sudah Dicatat',
        desc: `Tercatat jam ${latestUrinary.log_time}${keluhan ? ` - Keluhan: ${keluhan}` : ' - Tanpa keluhan'}.`,
        cardStyle: 'border-amber-200/80 bg-amber-50/70',
        badgeStyle: 'bg-amber-100 text-amber-800',
        href: '/history?tab=urinary',
      });
    }

    const latestWomens = data.womens_health_logs[0];
    if (latestWomens) {
      const gejala = [
        latestWomens.has_itching ? 'Gatal' : null,
        latestWomens.has_irritation ? 'Iritasi' : null,
        latestWomens.has_pain ? 'Nyeri' : null,
      ]
        .filter(Boolean)
        .join(', ');

      items.push({
        key: `womens-done-${latestWomens.id}`,
        tag: 'Kesehatan Kewanitaan',
        title: 'Catatan Kesehatan Sudah Dicatat',
        desc: `${latestWomens.color} - ${latestWomens.texture} (${latestWomens.amount}), aroma: ${latestWomens.odor}${gejala ? `, gejala: ${gejala}` : ''}.`,
        cardStyle: 'border-purple-200/80 bg-purple-50/70',
        badgeStyle: 'bg-purple-100 text-purple-800',
        href: '/history?tab=womens',
      });
    }
  }

  const activeItems = items.filter((i) => !dismissedKeys.includes(i.key));
  const hasBadge = activeItems.length > 0 || Boolean(alarmMed);

  const alarmModal = alarmMed ? (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: '#1f0710',
        backgroundImage: 'linear-gradient(180deg, #4c0519 0%, #881337 52%, #0f172a 100%)',
        color: '#ffffff',
      }}
      className="flex flex-col justify-between p-6"
    >
      <div className="mx-auto flex w-full max-w-[430px] items-center justify-between pt-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-white">
          <AlarmClock size={15} />
          ALARM OBAT AKTIF
        </span>
        <button
          type="button"
          onClick={() => {
            unlockAlarmAudio().catch(() => {});
            startAlarmLoop(1600);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/30"
        >
          <Volume2 size={14} />
          Bunyikan Lagi
        </button>
      </div>

      <div className="mx-auto my-auto w-full max-w-[430px] text-center">
        <AlarmMascot3D mood={mascotMood} />
        <p className="text-6xl font-black tracking-tight text-rose-200">{alarmMed.reminder_time}</p>
        <h2 className="mt-3 text-2xl font-extrabold leading-snug text-white">
          Waktunya Minum {alarmMed.medicine_name}
        </h2>
        <p className="mt-2 text-sm text-rose-100">
          Dosis: <span className="font-bold text-white">{alarmMed.dosage}</span>
          {SEP}
          {alarmMed.frequency}
        </p>
        <p className="mx-auto mt-4 max-w-xs rounded-2xl bg-slate-950/60 px-4 py-3 text-xs font-medium text-rose-100 ring-1 ring-white/15">
          Suara alarm akan terus berbunyi sampai kamu menekan <strong>Matikan Alarm</strong> atau{' '}
          <strong>Tunda 5 Menit</strong>.
        </p>
      </div>

      <div className="mx-auto w-full max-w-[430px] space-y-3 pb-3">
        <button
          type="button"
          disabled={closingAlarm}
          onClick={() => void handleMarkTakenFromAlarm()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 py-3.5 text-sm font-black text-emerald-950 shadow-xl transition hover:bg-emerald-300 active:scale-[0.99] disabled:opacity-70"
        >
          <CheckCircle2 size={17} />
          Sudah Minum & Catat Riwayat
        </button>

        <button
          type="button"
          disabled={closingAlarm}
          onClick={handleStopAlarm}
          className="w-full rounded-2xl bg-white py-3.5 text-sm font-black text-rose-950 shadow-xl transition hover:bg-rose-50 active:scale-[0.99] disabled:opacity-70"
        >
          Matikan Alarm
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={closingAlarm}
            onClick={handleSnoozeAlarm}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-white/25 bg-slate-950/50 py-3.5 text-xs font-bold text-white transition hover:bg-slate-950/75 disabled:opacity-70"
          >
            <RotateCcw size={14} />
            Tunda 5 Menit
          </button>
          <Link
            href="/history?tab=medication"
            onClick={() => {
              stopAlarmLoop();
              setAlarmMed(null);
              setClosingAlarm(false);
              setMascotMood('alarm');
              setOpen(false);
            }}
            className="inline-flex items-center justify-center rounded-2xl border border-white/25 bg-slate-950/50 py-3.5 text-xs font-bold text-white transition hover:bg-slate-950/75"
          >
            Buka Riwayat
          </Link>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="relative z-30 pointer-events-auto">
      <button
        type="button"
        onClick={(e) => void handleBellClick(e)}
        aria-label="Pemberitahuan"
        className="relative z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl border border-rose-200/80 bg-white shadow-sm transition hover:bg-rose-50 active:scale-95"
      >
        <svg
          viewBox="0 0 36 36"
          aria-hidden="true"
          className="h-7 w-7 drop-shadow-[0_2px_2px_rgba(120,53,15,0.28)]"
        >
          <defs>
            <linearGradient id="vyloraBellGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
          <path
            d="M18 5.5c-5.2 0-9 3.6-9 8.7v4.6c0 1.6-.6 3.1-1.7 4.3l-1.1 1.2c-.5.5-.1 1.4.6 1.4h18.4c.7 0 1.1-.9.6-1.4l-1.1-1.2c-1.1-1.2-1.7-2.7-1.7-4.3v-4.6c0-5.1-3.8-8.7-9-8.7Z"
            fill="url(#vyloraBellGold)"
            stroke="#A16207"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M14.3 10.2c1.2-1.4 2.8-2.2 4.7-2.3"
            fill="none"
            stroke="#FEF9C3"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path d="M14.8 27.2a3.4 3.4 0 0 0 6.4 0h-6.4Z" fill="#B45309" />
        </svg>
        {hasBadge && (
          <span className="pointer-events-none absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[#EF4444] shadow-xs ring-2 ring-white" />
        )}
      </button>

      {mounted && alarmModal ? createPortal(alarmModal, document.body) : null}

      {open && !alarmMed && (
        <div className="fixed inset-x-4 top-16 z-50 mx-auto max-w-sm rounded-3xl border border-rose-100 bg-white/95 p-4 shadow-2xl backdrop-blur-sm sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-80">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <h2 className="text-xs font-bold text-slate-800">Aktivitas Tercatat</h2>
              <p className="text-[10px] text-slate-500">
                {activeItems.length} catatan yang sudah dilakukan
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleTestAlarm()}
                className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
              >
                Tes Alarm
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup panel pemberitahuan"
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
            <span className="text-[10px] font-medium text-slate-600">
              {boundNotice || 'Kunci alarm ke HP & buka izin suara'}
            </span>
            <button
              type="button"
              onClick={() => void handleBindAlarmToThisDevice()}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-slate-800"
            >
              <Smartphone size={12} />
              Aktifkan di HP
            </button>
          </div>

          {activeItems.length === 0 ? (
            <p className="py-5 text-center text-xs text-slate-500">
              Belum ada aktivitas yang dicatat.
            </p>
          ) : (
            <div className="max-h-96 space-y-2.5 overflow-y-auto pr-0.5">
              {activeItems.map((item) => (
                <div
                  key={item.key}
                  className={`rounded-2xl border p-3.5 shadow-2xs transition ${item.cardStyle}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${item.badgeStyle}`}
                    >
                      {item.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDismissedKeys((prev) => [...prev, item.key])}
                      aria-label="Hapus kartu"
                      className="text-slate-400 transition hover:text-slate-700"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <p className="mt-1.5 text-xs font-bold text-slate-800">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">{item.desc}</p>

                  <div className="mt-2.5 flex items-center gap-2">
                    {item.onAction && (
                      <button
                        type="button"
                        onClick={item.onAction}
                        disabled={addingWater}
                        className="rounded-xl bg-sky-700 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-sky-800 disabled:opacity-50"
                      >
                        {item.actionLabel}
                      </button>
                    )}
                    {item.href && (
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Lihat Detail
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}