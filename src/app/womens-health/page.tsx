'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Flower2, Info, Bookmark } from 'lucide-react';

export default function WomensHealthPage() {
  const [form, setForm] = useState({
    color: 'Bening',
    texture: 'Cair',
    amount: 'Sedang',
    odor: 'Tidak Berbau',
    has_itching: false,
    has_irritation: false,
    has_pain: false,
  });

  const handleSubmit = async () => {
    const res = await fetch('/api/womens-health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) alert('Catatan kesehatan wanita berhasil disimpan!');
  };

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft size={18} />
        </Link>
        <Flower2 size={20} className="text-[#B85D7A]" />
        <h1 className="text-base font-bold text-slate-800">Kesehatan Wanita</h1>
      </div>

      <div className="bg-pink-100/70 rounded-2xl p-3 flex items-center gap-2.5 text-xs text-[#8A3652]">
        <Info size={18} className="shrink-0" />
        <p>Catat kondisi keputihan dan keluhan lainnya untuk memantau kesehatanmu.</p>
      </div>

      <div className="bg-white/90 rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-700">Karakteristik Keputihan</h2>

        {/* Pilihan Warna */}
        <div>
          <label className="text-xs font-medium text-gray-600 block mb-2">Warna ({form.color})</label>
          <div className="flex gap-3">
            {[
              { name: 'Bening', hex: 'bg-slate-50 border-gray-300' },
              { name: 'Putih Susu', hex: 'bg-amber-50 border-amber-200' },
              { name: 'Kuning', hex: 'bg-yellow-200 border-yellow-300' },
              { name: 'Kehijauan', hex: 'bg-emerald-200 border-emerald-300' },
            ].map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setForm({ ...form, color: c.name })}
                className={`w-8 h-8 rounded-full border-2 ${c.hex} ${
                  form.color === c.name ? 'ring-2 ring-[#B85D7A] scale-110' : ''
                }`}
              />
            ))}
          </div>
        </div>

        {/* Tekstur */}
        <div>
          <label className="text-xs font-medium text-gray-600 block mb-2">Tekstur</label>
          <div className="grid grid-cols-3 gap-2">
            {['Cair', 'Kental', 'Berlendir'].map((tex) => (
              <button
                key={tex}
                type="button"
                onClick={() => setForm({ ...form, texture: tex })}
                className={`py-2 rounded-xl text-xs font-medium border ${
                  form.texture === tex
                    ? 'bg-pink-100 border-[#B85D7A] text-[#8A3652]'
                    : 'bg-gray-50 border-gray-200 text-gray-600'
                }`}
              >
                {tex}
              </button>
            ))}
          </div>
        </div>

        {/* Jumlah & Bau */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Jumlah</label>
            <select
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-white"
            >
              <option>Sedikit</option>
              <option>Sedang</option>
              <option>Banyak</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Bau</label>
            <select
              value={form.odor}
              onChange={(e) => setForm({ ...form, odor: e.target.value })}
              className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-white"
            >
              <option>Tidak Berbau</option>
              <option>Asam Ringan</option>
              <option>Amis / Menyengat</option>
            </select>
          </div>
        </div>
      </div>

      {/* Keluhan Tambahan */}
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm">
        <h3 className="text-xs font-bold text-slate-700 mb-2.5">Keluhan Tambahan (opsional)</h3>
        <div className="flex justify-between gap-2 text-xs">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.has_itching}
              onChange={(e) => setForm({ ...form, has_itching: e.target.checked })}
              className="accent-[#B85D7A]"
            />
            Gatal
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.has_irritation}
              onChange={(e) => setForm({ ...form, has_irritation: e.target.checked })}
              className="accent-[#B85D7A]"
            />
            Iritasi
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.has_pain}
              onChange={(e) => setForm({ ...form, has_pain: e.target.checked })}
              className="accent-[#B85D7A]"
            />
            Nyeri
          </label>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        className="w-full py-3.5 rounded-full bg-[#B85D7A] text-white font-semibold text-sm shadow-md flex items-center justify-center gap-2"
      >
        <Bookmark size={16} />
        Simpan Catatan
      </button>
    </div>
  );
}
