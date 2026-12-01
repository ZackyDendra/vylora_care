'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface MedicationItem {
  id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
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

export default function ReminderBanner() {
  const [data, setData] = useState<HistoryPayload | null>(null);
  const [snoozeUntil, setSnoozeUntil] = useState<number>(0);
  const [dismissedKeys, setDismissedKeys] = useState<string[]>([]);
  const [addingWater, setAddingWater] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch(`/api/history?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as HistoryPayload;
      setData(json);
    } catch {
      // Abaikan error jaringan sementara
    }
  }, []);

  useEffect(() => {
    loadHistory();
    const interval = setInterval(loadHistory, 30000);
    return () => clearInterval(interval);
  }, [loadHistory]);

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

  if (!data || Date.now() < snoozeUntil) return null;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const reminders: {
    key: string;
    badge: string;
    title: string;
    description: string;
    tone: string;
    actionLabel?: string;
    onAction?: () => void;
    href?: string;
  }[] = [];

  // 1. Catatan Obat yang sudah tercatat
  if (data.medications.length > 0) {
    const medNames = data.medications
      .slice(0, 2)
      .map((m) => `${m.medicine_name} (${m.dosage})`)
      .join(', ');
    reminders.push({
      key: `meds-${data.medications.length}`,
      badge: 'Jadwal Obat',
      title: 'Catatan Obat Tercatat',
      description: `Sudah tercatat: ${medNames}${data.medications.length > 2 ? ' dll.' : ''}.`,
      tone: 'border-rose-200 bg-rose-50/90 text-rose-950',
      href: '/history?tab=medication',
    });
  }

  // 2. Catatan Asupan Air yang sudah dilakukan
  const todayWaterLogs = data.water_logs.filter((w) => {
    if (!w.logged_at) return true;
    return new Date(w.logged_at) >= todayStart;
  });
  const totalWaterToday = todayWaterLogs.reduce((sum, w) => sum + Number(w.amount_ml || 0), 0);
  const latestWater = data.water_logs[0];

  if (todayWaterLogs.length > 0 || totalWaterToday > 0) {
    const minutesSinceWater = latestWater?.logged_at
      ? Math.max(0, Math.floor((Date.now() - new Date(latestWater.logged_at).getTime()) / 60000))
      : null;

    reminders.push({
      key: `water-${totalWaterToday}-${latestWater?.id ?? ''}`,
      badge: 'Hidrasi',
      title: `Sudah Minum: ${totalWaterToday} ml / 2.000 ml`,
      description:
        minutesSinceWater !== null
          ? `Catatan terakhir ${minutesSinceWater} menit lalu (${latestWater?.amount_ml ?? 250} ml).`
          : 'Sudah ada catatan minum air tersimpan.',
      tone: 'border-sky-200 bg-sky-50/90 text-sky-950',
      actionLabel: addingWater ? 'Menyimpan...' : '+250 ml Air',
      onAction: () => handleQuickWater(250),
      href: '/history?tab=water',
    });
  }

  // 3. Catatan Keluhan Urin yang sudah dicatat
  const latestUrinary = data.urinary_logs[0];
  if (latestUrinary) {
    const symptoms = [
      latestUrinary.pain_during_urination ? 'Nyeri BAK' : null,
      latestUrinary.incomplete_emptying ? 'Tidak tuntas' : null,
      latestUrinary.cloudy_or_bloody ? 'Keruh/Berdarah' : null,
    ]
      .filter(Boolean)
      .join(', ');

    reminders.push({
      key: `urinary-${latestUrinary.id}`,
      badge: 'Pantauan Urin',
      title: 'Catatan BAK Sudah Dicatat',
      description: `Tercatat jam ${latestUrinary.log_time}${symptoms ? ` • Keluhan: ${symptoms}` : ' • Tanpa keluhan'}.`,
      tone: 'border-amber-200 bg-amber-50/90 text-amber-950',
      href: '/history?tab=urinary',
    });
  }

  // 4. Catatan Kesehatan Kewanitaan yang sudah dicatat
  const latestWomens = data.womens_health_logs[0];
  if (latestWomens) {
    const signs = [
      latestWomens.has_itching ? 'Gatal' : null,
      latestWomens.has_irritation ? 'Iritasi' : null,
      latestWomens.has_pain ? 'Nyeri' : null,
    ]
      .filter(Boolean)
      .join(', ');

    reminders.push({
      key: `womens-${latestWomens.id}`,
      badge: 'Kesehatan Kewanitaan',
      title: 'Catatan Kesehatan Sudah Dicatat',
      description: `Kondisi terakhir: ${latestWomens.color} • ${latestWomens.texture} (${latestWomens.amount}), aroma: ${latestWomens.odor}${signs ? `, gejala: ${signs}` : ''}.`,
      tone: 'border-fuchsia-200 bg-fuchsia-50/90 text-fuchsia-950',
      href: '/history?tab=womens',
    });
  }

  const activeReminders = reminders.filter((r) => !dismissedKeys.includes(r.key));
  if (activeReminders.length === 0) return null;

  return (
    <div className="space-y-2.5 mb-4">
      <div className="flex items-center justify-between text-xs text-neutral-600 px-1">
        <span className="font-medium">
          Aktivitas Tercatat ({activeReminders.length}) • Ringkasan Air: {totalWaterToday} ml
        </span>
        <button
          type="button"
          onClick={() => setSnoozeUntil(Date.now() + 15 * 60 * 1000)}
          className="underline hover:text-neutral-900"
        >
          Tunda 15 mnt
        </button>
      </div>

      {activeReminders.map((item) => (
        <div
          key={item.key}
          className={`rounded-2xl border p-3.5 shadow-xs transition ${item.tone}`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold">
              {item.badge}
            </span>
            <button
              type="button"
              onClick={() => setDismissedKeys((prev) => [...prev, item.key])}
              className="text-xs opacity-70 hover:opacity-100"
              aria-label="Tutup pengingat"
            >
              ×
            </button>
          </div>

          <p className="mt-1.5 text-sm font-semibold">{item.title}</p>
          <p className="mt-0.5 text-xs leading-relaxed opacity-90">{item.description}</p>

          <div className="mt-2.5 flex items-center gap-2">
            {item.onAction && (
              <button
                type="button"
                onClick={item.onAction}
                disabled={addingWater}
                className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800 disabled:opacity-50"
              >
                {item.actionLabel}
              </button>
            )}
            {item.href && (
              <Link
                href={item.href}
                className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-white"
              >
                Lihat Detail
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}