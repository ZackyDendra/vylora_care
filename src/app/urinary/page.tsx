'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Droplet, Trash2, Plus, Minus, BarChart2 } from 'lucide-react';
import { recordActivity } from '@/lib/activityLog';

interface UrinaryTimeSlot {
  id: string;
  log_time: string;
}

function formatCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

function createSlotsForCount(count: number, existing: UrinaryTimeSlot[]): UrinaryTimeSlot[] {
  const safeCount = Math.max(0, Math.min(20, count));
  if (safeCount <= existing.length) {
    return existing.slice(0, safeCount);
  }

  const next = [...existing];
  const baseTime = existing[existing.length - 1]?.log_time || formatCurrentHHMM();
  for (let i = existing.length; i < safeCount; i++) {
    next.push({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      log_time: i === existing.length ? formatCurrentHHMM() : baseTime,
    });
  }
  return next;
}

export default function UrinaryTrackerPage() {
  const [times, setTimes] = useState<UrinaryTimeSlot[]>([
    { id: '1', log_time: '07.00' },
    { id: '2', log_time: '10.00' },
    { id: '3', log_time: '12.30' },
    { id: '4', log_time: '15.00' },
    { id: '5', log_time: '17.20' },
  ]);
  const [newTime, setNewTime] = useState('19.30');
  const [symptoms, setSymptoms] = useState({
    pain_during_urination: false,
    incomplete_emptying: false,
    cloudy_or_bloody: false,
  });
  const [saving, setSaving] = useState(false);

  const handleSetExactCount = (targetCount: number) => {
    setTimes((prev) => createSlotsForCount(targetCount, prev));
  };

  const handleIncrement = () => {
    setTimes((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        log_time: formatCurrentHHMM(),
      },
    ]);
  };

  const handleDecrement = () => {
    setTimes((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
  };

  const handleAddTime = () => {
    const cleaned = newTime.trim() || formatCurrentHHMM();
    setTimes((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, log_time: cleaned },
    ]);
  };

  const handleDelete = (id: string) => {
    setTimes((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const latestTime = times[times.length - 1]?.log_time || newTime || formatCurrentHHMM();
      const res = await fetch('/api/urinary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          log_time: latestTime,
          total_count: times.length,
          times: times.map((t) => t.log_time),
          ...symptoms,
        }),
      });

      if (!res.ok) {
        alert('Gagal menyimpan catatan Urinary Tracker.');
        return;
      }

      const keluhan = [
        symptoms.pain_during_urination ? 'Nyeri BAK' : null,
        symptoms.incomplete_emptying ? 'Anyang-anyangan' : null,
        symptoms.cloudy_or_bloody ? 'Keruh/berdarah' : null,
      ].filter(Boolean);

      recordActivity({
        type: 'urinary_log',
        title: `Catatan BAK: ${times.length} kali hari ini`,
        detail: `Jam terakhir ${latestTime}${keluhan.length > 0 ? ` • Keluhan: ${keluhan.join(', ')}` : ' • Tanpa keluhan'}`,
      });

      alert(`Catatan Urinary Tracker (${times.length} kali BAK) berhasil disimpan!`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft size={18} />
        </Link>
        <Droplet size={20} className="text-purple-500" />
        <h1 className="text-base font-bold text-slate-800">Urinary Tracker</h1>
      </div>

      {/* Summary Card + Pilihan Jumlah BAK */}
      <div className="bg-blue-50/80 border border-blue-100 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-blue-500 shadow-sm">
              <Droplet size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-600">Hari ini, sudah</p>
              <p className="text-base font-bold text-slate-800">
                {times.length} kali buang air kecil
              </p>
            </div>
          </div>
          <BarChart2 size={24} className="text-indigo-400" />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={times.length === 0}
            className="px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-xs font-bold text-slate-700 flex items-center gap-1 disabled:opacity-40"
          >
            <Minus size={13} /> 1 Kali
          </button>
          <button
            type="button"
            onClick={handleIncrement}
            className="flex-1 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-2xs hover:bg-blue-700"
          >
            <Plus size={14} /> Tambah 1 Kali BAK
          </button>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-600">
            Atau pilih jumlah kali hari ini:
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
              const active = times.length === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleSetExactCount(num)}
                  className={`py-1.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-[#B85D7A] text-white shadow-2xs'
                      : 'bg-white text-slate-700 border border-blue-100 hover:bg-blue-100/60'
                  }`}
                >
                  {num}x
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Catatan BAK */}
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-700">Catatan BAK</h2>
        <div className="space-y-2 border-l-2 border-pink-200 ml-2 pl-4">
          {times.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-xl text-xs font-medium"
            >
              <span className="text-slate-700">{item.log_time}</span>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="text-rose-400 hover:text-rose-600"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className="w-24 text-xs px-3 py-2 rounded-xl border border-gray-200"
            placeholder="08.00"
          />
          <button
            type="button"
            onClick={handleAddTime}
            className="flex-1 py-2 rounded-full bg-[#B85D7A] text-white text-xs font-semibold flex items-center justify-center gap-1"
          >
            <Plus size={14} /> Tambah Catatan
          </button>
        </div>
      </div>

      {/* Gejala Saat BAK */}
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm space-y-2.5">
        <h3 className="text-xs font-bold text-slate-700">Gejala Saat BAK (opsional)</h3>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={symptoms.pain_during_urination}
            onChange={(e) =>
              setSymptoms({ ...symptoms, pain_during_urination: e.target.checked })
            }
            className="accent-[#B85D7A]"
          />
          Nyeri saat BAK
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={symptoms.incomplete_emptying}
            onChange={(e) =>
              setSymptoms({ ...symptoms, incomplete_emptying: e.target.checked })
            }
            className="accent-[#B85D7A]"
          />
          Anyang-anyangan
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={symptoms.cloudy_or_bloody}
            onChange={(e) =>
              setSymptoms({ ...symptoms, cloudy_or_bloody: e.target.checked })
            }
            className="accent-[#B85D7A]"
          />
          Urine keruh / berdarah
        </label>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={handleSave}
        className="w-full py-3.5 rounded-full bg-[#B85D7A] text-white font-semibold text-sm shadow-md disabled:opacity-60"
      >
        {saving ? 'Menyimpan...' : '+ Simpan'}
      </button>
    </div>
  );
}