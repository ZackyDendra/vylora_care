'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  X,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Clock,
  Calendar,
  Sparkles,
} from 'lucide-react';

type FrequencyKey = '1x' | '2x' | '3x' | '4x';
type RepeatPattern = 'daily' | 'alternate';

interface MedicationReminderItem {
  id: string;
  name: string;
  dosage: string;
  frequency: FrequencyKey;
  firstTime: string;
  repeatPattern: RepeatPattern;
  times: string[];
  endDate: string;
  takenToday: number;
  createdAt: string;
}

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const STORAGE_KEY = 'vylora_medication_reminders_v1';

const FREQUENCY_CONFIG: Record<
  FrequencyKey,
  { label: string; count: number; intervalHours: number }
> = {
  '1x': { label: '1x sehari (Setiap 24 jam)', count: 1, intervalHours: 24 },
  '2x': { label: '2x sehari (Setiap 12 jam)', count: 2, intervalHours: 12 },
  '3x': { label: '3x sehari (Setiap 8 jam)', count: 3, intervalHours: 8 },
  '4x': { label: '4x sehari (Setiap 6 jam)', count: 4, intervalHours: 6 },
};

function generateSchedule(firstTime: string, frequency: FrequencyKey): string[] {
  const match = /^(\d{1,2}):(\d{2})$/.exec(firstTime.trim());
  const baseHour = match ? Math.min(23, Math.max(0, Number(match[1]))) : 8;
  const minute = match ? Math.min(59, Math.max(0, Number(match[2]))) : 0;
  const { count, intervalHours } = FREQUENCY_CONFIG[frequency];

  const list: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const hour = (baseHour + i * intervalHours) % 24;
    list.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  }
  return list;
}

function getDefaultEndDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function CatFace3D({
  className = '',
  idSuffix = 'med',
}: {
  className?: string;
  idSuffix?: string;
}) {
  const coatGradId = `medCoat-${idSuffix}`;
  const innerEarId = `medEar-${idSuffix}`;

  return (
    <svg
      viewBox="0 0 76 46"
      aria-hidden="true"
      className={`pointer-events-none shrink-0 drop-shadow-[0_2px_3px_rgba(138,38,80,0.28)] ${className}`}
    >
      <defs>
        <linearGradient id={coatGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF8FB" />
          <stop offset="65%" stopColor="#FFD6E7" />
          <stop offset="100%" stopColor="#F5A9C8" />
        </linearGradient>
        <linearGradient id={innerEarId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <path
        d="M12 24 L15 5 L29 17 Z"
        fill={`url(#${coatGradId})`}
        stroke="#D95B8E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M16.2 20 L17.6 10.5 L24.5 16.5 Z" fill={`url(#${innerEarId})`} />
      <path
        d="M64 24 L61 5 L47 17 Z"
        fill={`url(#${coatGradId})`}
        stroke="#D95B8E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M59.8 20 L58.4 10.5 L51.5 16.5 Z" fill={`url(#${innerEarId})`} />
      <ellipse
        cx="38"
        cy="28"
        rx="23"
        ry="15.5"
        fill={`url(#${coatGradId})`}
        stroke="#D95B8E"
        strokeWidth="2"
      />
      <ellipse cx="38" cy="18.5" rx="9" ry="3.2" fill="#FFFFFF" opacity="0.7" />
      <circle cx="29.5" cy="27.5" r="3.2" fill="#4A152A" />
      <circle cx="28.4" cy="26.3" r="1.15" fill="#FFFFFF" />
      <circle cx="46.5" cy="27.5" r="3.2" fill="#4A152A" />
      <circle cx="45.4" cy="26.3" r="1.15" fill="#FFFFFF" />
      <ellipse cx="23.5" cy="31.5" rx="3.8" ry="2.1" fill="#FB7185" opacity="0.45" />
      <ellipse cx="52.5" cy="31.5" rx="3.8" ry="2.1" fill="#FB7185" opacity="0.45" />
      <path d="M36 30.2 L40 30.2 L38 32.8 Z" fill="#E11D48" />
      <path
        d="M34.3 34.3 Q36.2 36.8 38 34.2 Q39.8 36.8 41.7 34.3"
        fill="none"
        stroke="#7C2C48"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PillIcon3D({ sizeClass = 'h-7 w-7' }: { sizeClass?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(219,39,119,0.35)]`}
    >
      <defs>
        <linearGradient id="medPillPink3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9A8D4" />
          <stop offset="55%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
        <linearGradient id="medPillWhite3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
      </defs>
      <g transform="rotate(-38 18 18)">
        <rect x="5.5" y="11.5" width="12.5" height="13" rx="6.5" fill="url(#medPillPink3d)" />
        <rect
          x="18"
          y="11.5"
          width="12.5"
          height="13"
          rx="6.5"
          fill="url(#medPillWhite3d)"
          stroke="#F472B6"
          strokeWidth="1"
        />
        <path d="M10.2 15 h4.2" stroke="#FFE4E6" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function BellIcon3D({ sizeClass = 'h-6 w-6' }: { sizeClass?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(156,42,92,0.3)]`}
    >
      <defs>
        <linearGradient id="medBell3d" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="60%" stopColor="#E86D9E" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
      </defs>
      <path
        d="M18 6.5 C13.2 6.5 10 10.2 10 15.2 V21.5 L7.5 24.5 V26 H28.5 V24.5 L26 21.5 V15.2 C26 10.2 22.8 6.5 18 6.5 Z"
        fill="url(#medBell3d)"
      />
      <circle cx="18" cy="29" r="2.6" fill="#BE185D" />
    </svg>
  );
}

export default function MedicationPage() {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState<FrequencyKey>('3x');
  const [firstTime, setFirstTime] = useState('08:00');
  const [repeatPattern, setRepeatPattern] = useState<RepeatPattern>('daily');
  const [scheduleTimes, setScheduleTimes] = useState<string[]>(() =>
    generateSchedule('08:00', '3x')
  );
  const [endDate, setEndDate] = useState<string>(() => getDefaultEndDate());

  const [reminders, setReminders] = useState<MedicationReminderItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setReminders(parsed);
        }
      }
    } catch {
      // Abaikan error storage
    }

    fetch('/api/medications', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.data)
              ? data.data
              : null;
        if (list && list.length > 0) {
          setReminders((prev) => (prev.length > 0 ? prev : list));
        }
      })
      .catch(() => {});
  }, []);

  const persistReminders = (next: MedicationReminderItem[]) => {
    setReminders(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan error storage
    }
  };

  const handleFrequencyChange = (nextFreq: FrequencyKey) => {
    setFrequency(nextFreq);
    setScheduleTimes(generateSchedule(firstTime, nextFreq));
  };

  const handleFirstTimeChange = (nextTime: string) => {
    setFirstTime(nextTime);
    setScheduleTimes((prev) => {
      if (prev.length === 0) return generateSchedule(nextTime, frequency);
      const updated = [...prev];
      updated[0] = nextTime;
      return updated;
    });
  };

  const handleResetSchedule = () => {
    setScheduleTimes(generateSchedule(firstTime, frequency));
    showToast('Jadwal direset otomatis.');
  };

  const handleUpdateSlotTime = (index: number, value: string) => {
    setScheduleTimes((prev) => prev.map((t, idx) => (idx === index ? value : t)));
  };

  const handleRemoveSlot = (index: number) => {
    setScheduleTimes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddSlot = () => {
    const last = scheduleTimes[scheduleTimes.length - 1] ?? '20:00';
    const hour = Number.parseInt(last.split(':')[0] ?? '20', 10) || 20;
    const nextHour = (hour + 2) % 24;
    const nextSlot = `${String(nextHour).padStart(2, '0')}:00`;
    setScheduleTimes((prev) => [...prev, nextSlot]);
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Isi nama obat terlebih dahulu.');
      return;
    }

    const cleanTimes =
      scheduleTimes.length > 0
        ? Array.from(new Set(scheduleTimes.filter(Boolean))).sort()
        : [firstTime];

    const newItem: MedicationReminderItem = {
      id: `med-${Date.now()}`,
      name: name.trim(),
      dosage: dosage.trim() || 'Sesuai anjuran',
      frequency,
      firstTime,
      repeatPattern,
      times: cleanTimes,
      endDate,
      takenToday: 0,
      createdAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      }).catch(() => {});

      const nextList = [newItem, ...reminders];
      persistReminders(nextList);
      setName('');
      setDosage('');
      showToast('Pengingat obat tersimpan!');
    } finally {
      setSaving(false);
    }
  };

  const handleTakeDose = (id: string) => {
    const nextList = reminders.map((item) => {
      if (item.id !== id) return item;
      const maxDose = Math.max(1, item.times.length);
      const nextTaken = item.takenToday >= maxDose ? 0 : item.takenToday + 1;
      return { ...item, takenToday: nextTaken };
    });
    persistReminders(nextList);
  };

  const handleDeleteReminder = async (id: string) => {
    await fetch(`/api/medications/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(
      () => {}
    );
    persistReminders(reminders.filter((item) => item.id !== id));
    showToast('Pengingat dihapus.');
  };

  const totalSlots = useMemo(
    () => reminders.reduce((acc, item) => acc + Math.max(1, item.times.length), 0),
    [reminders]
  );

  return (
    <div style={CUTE_FONT_STYLE} className="min-h-[calc(100dvh-74px)] space-y-3.5 px-4 pt-3.5 pb-24">
      {/* Header 3D */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFE6F0] text-[#8A2650] shadow-[0_3px_0_#E67AA6] transition active:translate-y-0.5"
          >
            <ArrowLeft size={18} strokeWidth={2.5} />
          </Link>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF8FB] to-[#FFE2EE] shadow-[0_3px_0_#F2BED4]">
            <PillIcon3D />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-[#5C1D35]">Pengingat Obat</h1>
            <p className="text-[11px] font-medium text-[#8A2650]">Jadwal 3D rapi & fleksibel</p>
          </div>
        </div>
        <CatFace3D idSuffix="header" className="h-7 w-11" />
      </div>

      {/* Info Banner 3D */}
      <div className="flex items-center gap-3 rounded-2xl border border-[#E67AA6] bg-gradient-to-r from-[#FFF4F8] via-[#FFE6F0] to-[#F9C6DC]/75 px-3.5 py-2.5 shadow-[0_4px_0_#F0B7CF]">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 ring-1 ring-[#E67AA6]/60">
          <BellIcon3D />
        </div>
        <p className="text-xs font-medium leading-snug text-[#6E1F3E]">
          Atur jadwal obat sesuai resep dokter; jadwal awal dihitung otomatis dan tetap bisa kamu
          sesuaikan.
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#E67AA6] bg-gradient-to-r from-[#FFF8FB] to-[#FFE2EE] px-3.5 py-2 text-xs font-bold text-[#6E1F3E] shadow-sm">
          <Sparkles size={14} className="shrink-0 text-[#C9487C]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Form 3D (tanpa kotak pembungkus luar yang kaku) */}
      <form onSubmit={(e) => void handleSaveReminder(e)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Nama Obat</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Amoxicillin"
              className="w-full rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFF8FB] px-3.5 py-2.5 text-xs font-semibold text-[#4A152A] shadow-[0_3px_0_#F2BED4,inset_0_1px_0_#FFFFFF] placeholder:font-normal placeholder:text-[#B56D89] focus:border-[#C9487C] focus:outline-none focus:ring-2 focus:ring-[#F4A7C7]/60"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Dosis</label>
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="Contoh: 500 mg"
              className="w-full rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFF8FB] px-3.5 py-2.5 text-xs font-semibold text-[#4A152A] shadow-[0_3px_0_#F2BED4,inset_0_1px_0_#FFFFFF] placeholder:font-normal placeholder:text-[#B56D89] focus:border-[#C9487C] focus:outline-none focus:ring-2 focus:ring-[#F4A7C7]/60"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Frekuensi</label>
          <select
            value={frequency}
            onChange={(e) => handleFrequencyChange(e.target.value as FrequencyKey)}
            className="w-full rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFF8FB] px-3.5 py-2.5 text-xs font-bold text-[#4A152A] shadow-[0_3px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none focus:ring-2 focus:ring-[#F4A7C7]/60"
          >
            {(Object.keys(FREQUENCY_CONFIG) as FrequencyKey[]).map((key) => (
              <option key={key} value={key}>
                {FREQUENCY_CONFIG[key].label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C1D35]">
              Waktu Pengingat Pertama
            </label>
            <div className="relative">
              <input
                type="time"
                value={firstTime}
                onChange={(e) => handleFirstTimeChange(e.target.value)}
                className="w-full rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFF8FB] px-3 py-2.5 text-xs font-bold text-[#4A152A] shadow-[0_3px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Pola Pengulangan</label>
            <select
              value={repeatPattern}
              onChange={(e) => setRepeatPattern(e.target.value as RepeatPattern)}
              className="w-full rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFF8FB] px-3 py-2.5 text-xs font-bold text-[#4A152A] shadow-[0_3px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
            >
              <option value="daily">Setiap hari</option>
              <option value="alternate">Selang sehari</option>
            </select>
          </div>
        </div>

        {/* Jadwal Hari Ini 3D */}
        <div className="space-y-2.5 rounded-3xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF9FC] via-[#FFF1F7] to-[#FFE1EE] p-3.5 shadow-[0_4px_0_#EFAEC9]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#5C1D35]">
              <Clock size={14} className="text-[#C9487C]" />
              <span>Jadwal Hari Ini</span>
            </div>
            <button
              type="button"
              onClick={handleResetSchedule}
              className="inline-flex items-center gap-1 rounded-full border border-[#E67AA6] bg-white px-2.5 py-1 text-[10px] font-bold text-[#8A2650] shadow-[0_2px_0_#F2BED4] transition active:translate-y-0.5"
            >
              <RotateCcw size={11} />
              <span>Reset Otomatis</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {scheduleTimes.map((slot, idx) => (
              <div
                key={`${slot}-${idx}`}
                className="flex items-center gap-1 rounded-2xl border border-[#E67AA6] bg-white px-2.5 py-1.5 shadow-[0_3px_0_#F2BED4]"
              >
                <input
                  type="time"
                  value={slot}
                  onChange={(e) => handleUpdateSlotTime(idx, e.target.value)}
                  className="bg-transparent text-xs font-bold text-[#5C1D35] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(idx)}
                  aria-label={`Hapus jam ${slot}`}
                  className="rounded-lg p-0.5 text-[#A64B70] transition hover:bg-[#FFE4EF] hover:text-[#7C2C48]"
                >
                  <X size={13} />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddSlot}
              className="inline-flex items-center gap-1 rounded-2xl bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] px-3.5 py-1.5 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#9E2F5B] transition active:translate-y-0.5"
            >
              <Plus size={14} strokeWidth={2.6} />
              <span>Tambah Jam</span>
            </button>
          </div>
        </div>

        {/* Durasi Pengobatan */}
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#5C1D35]">
            <Calendar size={13} className="text-[#C9487C]" />
            <span>Durasi Pengobatan (Tanggal Selesai)</span>
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFF8FB] px-3.5 py-2.5 text-xs font-bold text-[#4A152A] shadow-[0_3px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] px-4 py-3 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_0_#9E2F5B] transition hover:brightness-105 active:translate-y-0.5 disabled:opacity-60"
        >
          <PillIcon3D sizeClass="h-5 w-5" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Pengingat Obat'}</span>
        </button>
      </form>

      {/* Daftar Pengingat Aktif 3D */}
      {reminders.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#7C2C48]">
              Jadwal Aktif ({reminders.length} obat)
            </h2>
            <span className="text-[10px] font-bold text-[#8A2650]">{totalSlots} dosis/hari</span>
          </div>

          <div className="space-y-2.5">
            {reminders.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF9FC] via-white to-[#FFE6F0] p-3 shadow-[0_4px_0_#F1BBD2]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <PillIcon3D sizeClass="h-5 w-5" />
                    <p className="truncate text-xs font-bold text-[#4A152A]">{item.name}</p>
                    <span className="rounded-full bg-[#F9C6DC] px-2 py-0.5 text-[10px] font-bold text-[#7C2C48]">
                      {item.dosage}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#7C2C48]">
                    Jam: {item.times.join(' • ')} • Sampai {item.endDate}
                  </p>
                  <p className="text-[10px] font-bold text-[#B83B6D]">
                    Diminum hari ini: {item.takenToday} / {Math.max(1, item.times.length)} dosis
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTakeDose(item.id)}
                    aria-label={`Catat dosis ${item.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-emerald-100 text-emerald-700 shadow-[0_3px_0_#A7F3D0] transition active:translate-y-0.5"
                  >
                    <CheckCircle2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteReminder(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-gradient-to-b from-white to-[#FFE4E6] text-rose-600 shadow-[0_3px_0_#FECDD3] transition active:translate-y-0.5"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}