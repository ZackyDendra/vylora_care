'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell, Info, Bookmark, Clock, Plus, X } from 'lucide-react';
import { recordActivity } from '@/lib/activityLog';
import {
  getAlarmDeviceId,
  setActiveAlarmDeviceId,
  unlockAlarmAudio,
} from '@/lib/alarmSound';

interface MedicationRow {
  id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  reminder_time?: string | null;
  repeat_interval?: string | null;
  is_taken_today?: boolean | null;
}

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const SEP = ' \u00B7 ';

function normalizeHHMM(raw: string): string | null {
  const cleaned = raw.trim().replace('.', ':');
  const match = cleaned.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getIntervalHours(frequency: string): { count: number; stepHours: number } {
  if (frequency.includes('3x') || frequency.includes('8 jam')) {
    return { count: 3, stepHours: 8 };
  }
  if (frequency.includes('2x') || frequency.includes('12 jam')) {
    return { count: 2, stepHours: 12 };
  }
  return { count: 1, stepHours: 24 };
}

function generateScheduleTimes(startTime: string, frequency: string): string[] {
  const base = normalizeHHMM(startTime);
  if (!base) return ['08:00'];

  const [hStr, mStr] = base.split(':');
  const startMinutes = Number(hStr) * 60 + Number(mStr);
  const { count, stepHours } = getIntervalHours(frequency);

  const times: string[] = [];
  for (let i = 0; i < count; i++) {
    const totalMins = (startMinutes + i * stepHours * 60) % 1440;
    const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
    const mm = String(totalMins % 60).padStart(2, '0');
    const formatted = `${hh}:${mm}`;
    if (!times.includes(formatted)) {
      times.push(formatted);
    }
  }
  return times.length > 0 ? times : [base];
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

function PillIcon3D({ sizeClass = 'h-6 w-6' }: { sizeClass?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(219,39,119,0.35)]`}
    >
      <defs>
        <linearGradient id="med3dTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9A8D4" />
          <stop offset="55%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
        <linearGradient id="med3dBot" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
      </defs>
      <g transform="rotate(-38 18 18)">
        <rect x="5.5" y="11.5" width="12.5" height="13" rx="6.5" fill="url(#med3dTop)" />
        <rect
          x="18"
          y="11.5"
          width="12.5"
          height="13"
          rx="6.5"
          fill="url(#med3dBot)"
          stroke="#F472B6"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

export default function MedicationsPage() {
  const [form, setForm] = useState({
    medicine_name: '',
    dosage: '',
    frequency: '3x sehari (Setiap 8 jam)',
    reminder_time: '08:00',
    repeat_interval: 'Setiap hari',
    end_date: '2026-12-05',
  });
  const [customSlots, setCustomSlots] = useState<string[]>(() =>
    generateScheduleTimes('08:00', '3x sehari (Setiap 8 jam)')
  );
  const [newSlotTime, setNewSlotTime] = useState('20:00');
  const [medications, setMedications] = useState<MedicationRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadMedications = useCallback(async () => {
    try {
      const res = await fetch(`/api/medications?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.medications)) {
        setMedications(json.medications);
      }
    } catch {
      // Abaikan error jaringan sementara
    }
  }, []);

  useEffect(() => {
    loadMedications();
  }, [loadMedications]);

  const handleFrequencyChange = (nextFrequency: string) => {
    setForm((prev) => ({ ...prev, frequency: nextFrequency }));
    setCustomSlots(generateScheduleTimes(form.reminder_time, nextFrequency));
  };

  const handleStartTimeChange = (nextStartTime: string) => {
    setForm((prev) => ({ ...prev, reminder_time: nextStartTime }));
    if (normalizeHHMM(nextStartTime)) {
      setCustomSlots(generateScheduleTimes(nextStartTime, form.frequency));
    }
  };

  const handleSlotChange = (index: number, nextValue: string) => {
    const normalized = normalizeHHMM(nextValue) || nextValue;
    setCustomSlots((prev) => prev.map((slot, idx) => (idx === index ? normalized : slot)));
  };

  const handleRemoveSlot = (index: number) => {
    setCustomSlots((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index)));
  };

  const handleAddSlot = () => {
    const normalized = normalizeHHMM(newSlotTime);
    if (!normalized) return;
    setCustomSlots((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = form.medicine_name.trim();
    const trimmedDosage = form.dosage.trim();

    if (!trimmedName || !trimmedDosage) {
      setFeedback({ type: 'error', text: 'Harap isi nama obat dan dosis.' });
      return;
    }

    unlockAlarmAudio().catch(() => {});

    const cleanedSlots = Array.from(
      new Set(
        customSlots
          .map((s) => normalizeHHMM(s) || s.trim())
          .filter(Boolean)
      )
    );
    const fallbackStart = normalizeHHMM(form.reminder_time) || form.reminder_time || '08:00';
    const finalSlots = cleanedSlots.length > 0 ? cleanedSlots : [fallbackStart];
    const slotsText = finalSlots.join(', ');

    setSaving(true);
    try {
      const res = await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicine_name: trimmedName,
          dosage: trimmedDosage,
          frequency: form.frequency,
          reminder_time: slotsText,
          repeat_interval: form.repeat_interval,
          end_date: form.end_date,
        }),
      });

      const rawText = await res.text();
      let data: { id?: string; error?: string; message?: string; details?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        setFeedback({
          type: 'error',
          text: `Respons tidak valid (HTTP ${res.status}): ${rawText.slice(0, 140)}`,
        });
        return;
      }

      if (!res.ok) {
        const baseErr = data.error || data.message || `Gagal menyimpan pengingat (HTTP ${res.status}).`;
        const detailErr = data.details ? ` \u2014 ${data.details}` : '';
        setFeedback({
          type: 'error',
          text: `${baseErr}${detailErr}`,
        });
        return;
      }

      const myDeviceId = getAlarmDeviceId();
      setActiveAlarmDeviceId(myDeviceId);
      if (data.id && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(`vylora_med_owner_${data.id}`, myDeviceId);
        } catch {}
      }

      recordActivity({
        type: 'setup_medication',
        title: `Jadwal obat: ${trimmedName} (${trimmedDosage})`,
        detail: `${form.frequency}${SEP}Jam ${slotsText}`,
      });

      setFeedback({
        type: 'success',
        text: `Pengingat obat tersimpan dengan jadwal: ${slotsText}.`,
      });
      setForm((prev) => ({
        ...prev,
        medicine_name: '',
        dosage: '',
      }));
      await loadMedications();
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      setFeedback({ type: 'error', text: `Kesalahan jaringan: ${detail}` });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form style={CUTE_FONT_STYLE} onSubmit={handleSubmit} className="space-y-4 p-5 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFE6F0] text-[#8A2650] shadow-[0_3px_0_#E67AA6] transition active:translate-y-0.5"
          >
            <ArrowLeft size={18} strokeWidth={2.5} />
          </Link>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF8FB] to-[#FFE2EE] shadow-[0_3px_0_#F2BED4]">
            <PillIcon3D />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-[#5C1D35]">Pengingat Obat</h1>
            <p className="text-[11px] font-medium text-[#8A2650]">Jadwal 3D & alarm terhubung</p>
          </div>
        </div>
        <CatFace3D idSuffix="header" className="h-7 w-11" />
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-[#E67AA6] bg-gradient-to-r from-[#FFF4F8] via-[#FFE6F0] to-[#F9C6DC]/75 p-3 text-xs text-[#6E1F3E] shadow-[0_4px_0_#F0B7CF]">
        <Bell size={18} className="shrink-0 text-[#C9487C]" />
        <p className="font-medium">
          Atur jadwal obat sesuai resep dokter; jadwal awal dihitung otomatis dan tetap bisa kamu sesuaikan.
        </p>
      </div>

      {feedback && (
        <div
          className={`break-words rounded-2xl border p-3 text-xs font-semibold shadow-xs ${
            feedback.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-rose-300 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="space-y-3.5 rounded-3xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF9FC] via-white to-[#FFE6F0] p-4 shadow-[0_4px_0_#F1BBD2]">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Nama Obat</label>
          <input
            type="text"
            placeholder="Contoh: Amoxicillin"
            value={form.medicine_name}
            onChange={(e) => setForm({ ...form, medicine_name: e.target.value })}
            className="w-full rounded-xl border border-[#E67AA6] bg-white p-2.5 text-xs font-medium text-[#4A152A] shadow-inner focus:border-[#C9487C] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Dosis</label>
          <input
            type="text"
            placeholder="Contoh: 500 mg"
            value={form.dosage}
            onChange={(e) => setForm({ ...form, dosage: e.target.value })}
            className="w-full rounded-xl border border-[#E67AA6] bg-white p-2.5 text-xs font-medium text-[#4A152A] shadow-inner focus:border-[#C9487C] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Frekuensi</label>
          <select
            value={form.frequency}
            onChange={(e) => handleFrequencyChange(e.target.value)}
            className="w-full rounded-xl border border-[#E67AA6] bg-white p-2.5 text-xs font-bold text-[#4A152A] shadow-[0_2px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
          >
            <option>1x sehari</option>
            <option>2x sehari (Setiap 12 jam)</option>
            <option>3x sehari (Setiap 8 jam)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#5C1D35]">Waktu Pengingat Pertama</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              value={form.reminder_time}
              onChange={(e) => handleStartTimeChange(e.target.value)}
              className="rounded-xl border border-[#E67AA6] bg-white p-2.5 text-xs font-bold text-[#4A152A] shadow-[0_2px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
            />
            <select
              value={form.repeat_interval}
              onChange={(e) => setForm({ ...form, repeat_interval: e.target.value })}
              className="rounded-xl border border-[#E67AA6] bg-white p-2.5 text-xs font-bold text-[#4A152A] shadow-[0_2px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
            >
              <option>Setiap hari</option>
              <option>Hari tertentu</option>
            </select>
          </div>

          <div className="mt-2.5 space-y-2.5 rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF5F9] to-[#FFE1EE] p-3 shadow-[0_3px_0_#EFAEC9]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5C1D35]">
                <Clock size={13} className="text-[#C9487C]" />
                <span>Jadwal Hari Ini (Bisa Diubah / Hapus / Tambah)</span>
              </div>
              <button
                type="button"
                onClick={() => setCustomSlots(generateScheduleTimes(form.reminder_time, form.frequency))}
                className="text-[10px] font-bold text-[#B83B6D] underline hover:text-[#7C2C48]"
              >
                Reset Otomatis
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {customSlots.map((slot, idx) => (
                <div
                  key={`${idx}-${slot}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E67AA6] bg-white px-2 py-1 shadow-[0_2px_0_#F2BED4]"
                >
                  <input
                    type="time"
                    value={slot}
                    onChange={(e) => handleSlotChange(idx, e.target.value)}
                    aria-label={`Jam ke-${idx + 1}`}
                    className="bg-transparent text-[11px] font-bold text-[#5C1D35] focus:outline-none"
                  />
                  {customSlots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      aria-label={`Hapus jam ${slot}`}
                      className="rounded-full p-0.5 text-[#A64B70] hover:bg-[#FFE4EF] hover:text-rose-600"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="time"
                value={newSlotTime}
                onChange={(e) => setNewSlotTime(e.target.value)}
                aria-label="Jam tambahan"
                className="rounded-xl border border-[#E67AA6] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#4A152A]"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] px-3 py-1.5 text-[11px] font-bold text-white shadow-[0_3px_0_#9E2F5B] transition active:translate-y-0.5"
              >
                <Plus size={13} />
                Tambah Jam
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#5C1D35]">
            Durasi Pengobatan (Tanggal Selesai)
          </label>
          <input
            type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            className="w-full rounded-xl border border-[#E67AA6] bg-white p-2.5 text-xs font-bold text-[#4A152A] shadow-[0_2px_0_#F2BED4] focus:border-[#C9487C] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 pt-1 text-xs text-[#8A2650]">
          <Info size={16} className="text-[#C9487C]" />
          <span className="font-semibold">Sesuai resep dokter</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] py-3.5 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_0_#9E2F5B] transition hover:brightness-105 active:translate-y-0.5 disabled:opacity-60"
      >
        <Bookmark size={16} />
        {saving ? 'Menyimpan...' : 'Simpan Pengingat'}
      </button>

      <div className="space-y-2.5 rounded-3xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF9FC] via-white to-[#FFE6F0] p-4 shadow-[0_4px_0_#F1BBD2]">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#5C1D35]">Daftar Obat Tersimpan</h2>
          <span className="text-[11px] font-bold text-[#8A2650]">{medications.length} obat</span>
        </div>

        {medications.length === 0 ? (
          <p className="py-2 text-xs text-[#8A2650]">Belum ada jadwal obat tersimpan.</p>
        ) : (
          <div className="space-y-2">
            {medications.map((med) => (
              <div
                key={med.id}
                className="rounded-2xl border border-[#F2BED4] bg-white/95 p-3 text-xs shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#4A152A]">
                    {med.medicine_name}{' '}
                    <span className="font-semibold text-[#8A2650]">({med.dosage})</span>
                  </p>
                  <span className="rounded-full bg-[#F9C6DC] px-2.5 py-0.5 text-[10px] font-bold text-[#7C2C48]">
                    {med.is_taken_today ? 'Sudah diminum' : 'Aktif'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium text-[#7C2C48]">
                  {med.frequency}
                  {SEP}Jam:{' '}
                  <span className="font-bold text-[#4A152A]">{med.reminder_time || '-'}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}