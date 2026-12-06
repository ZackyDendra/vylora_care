'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pill, Bell, Info, Bookmark, Clock, Plus, X } from 'lucide-react';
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
        const detailErr = data.details ? ` — ${data.details}` : '';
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
        detail: `${form.frequency} • Jam ${slotsText}`,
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
    <form onSubmit={handleSubmit} className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft size={18} />
        </Link>
        <Pill size={20} className="text-purple-500" />
        <h1 className="text-base font-bold text-slate-800">Pengingat Obat</h1>
      </div>

      <div className="bg-purple-100/70 rounded-2xl p-3 flex items-center gap-2.5 text-xs text-slate-700">
        <Bell size={18} className="text-purple-600 shrink-0" />
        <p>Atur jadwal obat sesuai resep dokter; jadwal awal dihitung otomatis dan tetap bisa kamu sesuaikan.</p>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl p-3 text-xs font-medium border break-words ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-600'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="bg-white/90 rounded-2xl p-4 shadow-sm space-y-3.5">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Nama Obat</label>
          <input
            type="text"
            placeholder="Contoh: Amoxicillin"
            value={form.medicine_name}
            onChange={(e) => setForm({ ...form, medicine_name: e.target.value })}
            className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Dosis</label>
          <input
            type="text"
            placeholder="Contoh: 500 mg"
            value={form.dosage}
            onChange={(e) => setForm({ ...form, dosage: e.target.value })}
            className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Frekuensi</label>
          <select
            value={form.frequency}
            onChange={(e) => handleFrequencyChange(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-white"
          >
            <option>1x sehari</option>
            <option>2x sehari (Setiap 12 jam)</option>
            <option>3x sehari (Setiap 8 jam)</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Waktu Pengingat Pertama</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              value={form.reminder_time}
              onChange={(e) => handleStartTimeChange(e.target.value)}
              className="text-xs p-2.5 rounded-xl border border-gray-200"
            />
            <select
              value={form.repeat_interval}
              onChange={(e) => setForm({ ...form, repeat_interval: e.target.value })}
              className="text-xs p-2.5 rounded-xl border border-gray-200 bg-white"
            >
              <option>Setiap hari</option>
              <option>Hari tertentu</option>
            </select>
          </div>

          <div className="mt-2.5 rounded-xl bg-purple-50/80 border border-purple-100 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-purple-900">
                <Clock size={13} />
                <span>Jadwal Hari Ini (Bisa Diubah / Hapus / Tambah)</span>
              </div>
              <button
                type="button"
                onClick={() => setCustomSlots(generateScheduleTimes(form.reminder_time, form.frequency))}
                className="text-[10px] font-semibold text-purple-700 underline hover:text-purple-900"
              >
                Reset Otomatis
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {customSlots.map((slot, idx) => (
                <div
                  key={`${idx}-${slot}`}
                  className="inline-flex items-center gap-1 rounded-xl bg-white px-2 py-1 ring-1 ring-purple-200"
                >
                  <input
                    type="time"
                    value={slot}
                    onChange={(e) => handleSlotChange(idx, e.target.value)}
                    aria-label={`Jam ke-${idx + 1}`}
                    className="bg-transparent text-[11px] font-bold text-purple-900 focus:outline-none"
                  />
                  {customSlots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      aria-label={`Hapus jam ${slot}`}
                      className="rounded-full p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
                className="rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 rounded-xl bg-purple-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-purple-800"
              >
                <Plus size={13} />
                Tambah Jam
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Durasi Pengobatan (Tanggal Selesai)</label>
          <input
            type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-indigo-700 pt-1">
          <Info size={16} />
          <span className="font-medium">Sesuai resep dokter</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full py-3.5 rounded-full bg-[#B85D7A] text-white font-semibold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Bookmark size={16} />
        {saving ? 'Menyimpan...' : 'Simpan Pengingat'}
      </button>

      <div className="bg-white/90 rounded-2xl p-4 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-800">Daftar Obat Tersimpan</h2>
          <span className="text-[11px] font-semibold text-slate-500">{medications.length} obat</span>
        </div>

        {medications.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">Belum ada jadwal obat tersimpan.</p>
        ) : (
          <div className="space-y-2">
            {medications.map((med) => (
              <div
                key={med.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-slate-800">
                    {med.medicine_name} <span className="font-normal text-slate-600">({med.dosage})</span>
                  </p>
                  <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-800">
                    {med.is_taken_today ? 'Sudah diminum' : 'Aktif'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  {med.frequency} • Jam: <span className="font-semibold text-slate-800">{med.reminder_time || '-'}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}