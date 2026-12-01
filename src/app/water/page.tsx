'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, GlassWater, Bell, Lightbulb } from 'lucide-react';

export default function WaterTrackerPage() {
  const [intake, setIntake] = useState(850);
  const target = 2000;

  useEffect(() => {
    fetch('/api/water')
      .then((res) => res.json())
      .then((data) => {
        if (data.total > 0) setIntake(data.total);
      })
      .catch(() => {});
  }, []);

  const handleAddWater = async (ml: number) => {
    setIntake((prev) => prev + ml);
    await fetch('/api/water', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount_ml: ml }),
    });
  };

  return (
    <div className="p-5 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft size={18} />
        </Link>
        <GlassWater size={20} className="text-blue-500" />
        <h1 className="text-base font-bold text-slate-800">Water Tracker</h1>
      </div>

      {/* Progress Lingkaran */}
      <div className="flex flex-col items-center justify-center py-4">
        <div className="w-44 h-44 rounded-full bg-white shadow-inner border-8 border-blue-200 flex flex-col items-center justify-center">
          <GlassWater size={36} className="text-blue-400 mb-1" />
          <span className="text-2xl font-bold text-slate-800">{intake} ml</span>
          <span className="text-xs text-gray-400">/ {target} ml</span>
        </div>
        <p className="text-xs text-center text-slate-600 mt-4 max-w-[230px]">
          Ayo minum air lebih banyak untuk menjaga kesehatan saluran kemih!
        </p>
      </div>

      {/* Tombol Tambah Cepat */}
      <div className="grid grid-cols-3 gap-3">
        {[150, 250, 500].map((ml) => (
          <button
            key={ml}
            onClick={() => handleAddWater(ml)}
            className="bg-white py-3.5 rounded-2xl shadow-sm border border-blue-100 flex flex-col items-center gap-1 hover:bg-blue-50 transition active:scale-95"
          >
            <GlassWater size={22} className="text-blue-400" />
            <span className="text-xs font-bold text-slate-700">+ {ml} ml</span>
          </button>
        ))}
      </div>

      {/* Tips Card */}
      <div className="bg-amber-50/80 border border-amber-100 rounded-2xl p-3.5 flex gap-3 items-start">
        <Lightbulb size={20} className="text-amber-500 shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-600 leading-relaxed">
          <strong className="text-slate-800">Tips:</strong> Kebutuhan cairan setiap orang berbeda, namun umumnya sekitar 6–8 gelas per hari.
        </p>
      </div>

      <button
        onClick={() => alert('Pengingat minum air setiap 2 jam aktif!')}
        className="w-full py-3.5 rounded-full bg-[#B85D7A] text-white font-semibold text-sm shadow-md flex items-center justify-center gap-2"
      >
        <Bell size={16} />
        Atur Pengingat Minum
      </button>
    </div>
  );
}
