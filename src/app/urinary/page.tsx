'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Droplet, Trash2, Plus, BarChart2 } from 'lucide-react';

export default function UrinaryTrackerPage() {
  const [times, setTimes] = useState([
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

  const handleAddTime = () => {
    setTimes([...times, { id: Date.now().toString(), log_time: newTime }]);
  };

  const handleDelete = (id: string) => {
    setTimes(times.filter((t) => t.id !== id));
  };

  const handleSave = async () => {
    await fetch('/api/urinary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        log_time: newTime,
        ...symptoms,
      }),
    });
    alert('Catatan Urinary Tracker berhasil disimpan!');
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

      {/* Summary Card */}
      <div className="bg-blue-50/80 border border-blue-100 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-blue-500 shadow-sm">
            <Droplet size={22} />
          </div>
          <div>
            <p className="text-xs text-slate-600">Hari ini, sudah</p>
            <p className="text-base font-bold text-slate-800">{times.length} kali buang air kecil</p>
          </div>
        </div>
        <BarChart2 size={24} className="text-indigo-400" />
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
              <button onClick={() => handleDelete(item.id)} className="text-rose-400 hover:text-rose-600">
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
            onChange={(e) => setSymptoms({ ...symptoms, pain_during_urination: e.target.checked })}
            className="accent-[#B85D7A]"
          />
          Nyeri saat BAK
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={symptoms.incomplete_emptying}
            onChange={(e) => setSymptoms({ ...symptoms, incomplete_emptying: e.target.checked })}
            className="accent-[#B85D7A]"
          />
          Anyang-anyangan
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={symptoms.cloudy_or_bloody}
            onChange={(e) => setSymptoms({ ...symptoms, cloudy_or_bloody: e.target.checked })}
            className="accent-[#B85D7A]"
          />
          Urine keruh / berdarah
        </label>
      </div>

      <button
        onClick={handleSave}
        className="w-full py-3.5 rounded-full bg-[#B85D7A] text-white font-semibold text-sm shadow-md"
      >
        + Simpan
      </button>
    </div>
  );
}
