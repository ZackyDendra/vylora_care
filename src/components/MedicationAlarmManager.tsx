'use client';

import { useEffect, useRef, useState } from 'react';
import {
  startAlarmLoop,
  stopAlarmLoop,
  unlockAlarmAudio,
} from '@/lib/alarmSound';

interface MedicationItem {
  id: string;
  medicine_name: string;
  dosage: string;
  reminder_time: string;
  is_taken_today?: boolean;
}

function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function MedicationAlarmManager({
  medications,
}: {
  medications: MedicationItem[];
}) {
  const [activeAlarm, setActiveAlarm] = useState<MedicationItem | null>(null);
  const triggeredMinuteRef = useRef<string>('');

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
        startAlarmLoop(1200);
      }
    };

    checkSchedule();
    const interval = setInterval(checkSchedule, 3000);
    return () => clearInterval(interval);
  }, [medications]);

  const handleStopAlarm = () => {
    stopAlarmLoop();
    setActiveAlarm(null);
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

        <button
          type="button"
          onClick={handleStopAlarm}
          className="mt-6 w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white shadow-lg active:scale-95"
        >
          Matikan Alarm
        </button>
      </div>
    </div>
  );
}