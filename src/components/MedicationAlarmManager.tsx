'use client';

import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { startAlarmLoop, stopAlarmLoop } from '@/lib/alarmSound';
import {
  buildAlarmNotificationId,
  cancelMedicationAlarm,
  syncMedicationAlarms,
} from '@/lib/nativeAlarm';

export interface MedicationItem {
  id: string;
  medicine_name: string;
  dosage: string;
  reminder_time: string;
  is_taken_today?: boolean;
}

interface MedicationAlarmManagerProps {
  medications: MedicationItem[];
  onMarkTaken?: (medication: MedicationItem, hhmm: string) => Promise<void> | void;
}

function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function MedicationAlarmManager({
  medications,
  onMarkTaken,
}: MedicationAlarmManagerProps) {
  const [activeAlarm, setActiveAlarm] = useState<MedicationItem | null>(null);
  const [activeHHMM, setActiveHHMM] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const triggeredMinuteRef = useRef<string>('');

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    syncMedicationAlarms(medications).catch((err) => {
      console.error('Gagal sinkronisasi alarm native:', err);
    });
  }, [medications]);

  useEffect(() => {
    const checkSchedule = () => {
      const currentHHMM = getCurrentHHMM();
      const todayKey = new Date().toDateString();

      const dueMed = medications.find((med) => {
        if (med.is_taken_today) return false;
        const times = med.reminder_time
          .split(',')
          .map((t) => t.trim().slice(0, 5));
        const triggerKey = `${todayKey}_${med.id}_${currentHHMM}`;
        return (
          times.includes(currentHHMM) &&
          triggeredMinuteRef.current !== triggerKey
        );
      });

      if (dueMed) {
        triggeredMinuteRef.current = `${todayKey}_${dueMed.id}_${currentHHMM}`;
        setActiveAlarm(dueMed);
        setActiveHHMM(currentHHMM);

        if (!Capacitor.isNativePlatform()) {
          startAlarmLoop(1200);
        }
      }
    };

    checkSchedule();
    const interval = setInterval(checkSchedule, 3000);
    return () => clearInterval(interval);
  }, [medications]);

  const dismissCurrentAlarm = async () => {
    stopAlarmLoop();

    if (activeAlarm && activeHHMM && Capacitor.isNativePlatform()) {
      const notifId = buildAlarmNotificationId(activeAlarm.id, activeHHMM);
      await cancelMedicationAlarm(notifId).catch(() => {});
    }

    setActiveAlarm(null);
    setActiveHHMM('');
  };

  const handleStopAlarm = async () => {
    if (isSubmitting) return;
    await dismissCurrentAlarm();
  };

  const handleMarkAsTaken = async () => {
    if (!activeAlarm || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const medToUpdate = activeAlarm;
      const hhmmToLog = activeHHMM || getCurrentHHMM();

      if (onMarkTaken) {
        await onMarkTaken(medToUpdate, hhmmToLog);
      }

      await dismissCurrentAlarm();
    } catch (err) {
      console.error('Gagal menandai obat sudah diminum:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!activeAlarm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-rose-600">
          Alarm Pengingat Obat
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          {activeAlarm.medicine_name}
        </h2>
        <p className="mt-1 text-base text-slate-600">
          Dosis: {activeAlarm.dosage} • Pukul {activeAlarm.reminder_time}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleMarkAsTaken}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white shadow-lg transition active:scale-95 disabled:opacity-60"
          >
            {isSubmitting ? 'Menyimpan...' : 'Sudah Diminum'}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleStopAlarm}
            className="w-full rounded-xl border border-slate-200 bg-slate-100 py-3 text-sm font-semibold text-slate-700 transition active:scale-95 disabled:opacity-60"
          >
            Matikan Alarm
          </button>
        </div>
      </div>
    </div>
  );
}