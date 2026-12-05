'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Droplet,
  Pill,
  Flower2,
  BookOpen,
  History,
  User,
  GlassWater,
  Plus,
  Pencil,
  Check,
  X,
} from 'lucide-react';

interface DashboardSummary {
  water: { current: number; target: number };
  medication: { taken: number; total: number };
}

const DEFAULT_SUMMARY: DashboardSummary = {
  water: { current: 850, target: 2000 },
  medication: { taken: 1, total: 2 },
};

function getCoreName(fullName?: string | null): string {
  if (!fullName) return 'Teman';
  const cleaned = fullName.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Teman';

  const parts = cleaned.split(' ');
  const prefixes = ['muhammad', 'mochammad', 'achmad', 'ahmad', 'nur'];
  if (parts.length > 1 && prefixes.includes(parts[0].toLowerCase())) {
    return parts[1];
  }

  return parts[0];
}

function getTodayStorageKey(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `vylora_dashboard_${yyyy}-${mm}-${dd}`;
}

async function persistSummaryToApi(nextSummary: DashboardSummary) {
  try {
    const res = await fetch('/api/dashboard', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextSummary),
    });
    if (res.ok || res.status !== 405) return;

    await fetch('/api/dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextSummary),
    });
  } catch {
    // Tetap aman walau endpoint belum menangani update
  }
}

export default function HomePage() {
  const [userName, setUserName] = useState<string>('Teman');
  const [summary, setSummary] = useState<DashboardSummary>(DEFAULT_SUMMARY);

  // Mode edit Minum Air
  const [editingWater, setEditingWater] = useState(false);
  const [waterCurrentInput, setWaterCurrentInput] = useState('850');
  const [waterTargetInput, setWaterTargetInput] = useState('2000');

  // Mode edit Obat
  const [editingMed, setEditingMed] = useState(false);
  const [medTakenInput, setMedTakenInput] = useState('1');
  const [medTotalInput, setMedTotalInput] = useState('2');

  const applySummaryUpdate = (nextSummary: DashboardSummary) => {
    setSummary(nextSummary);
    try {
      localStorage.setItem(getTodayStorageKey(), JSON.stringify(nextSummary));
    } catch {
      // Abaikan error storage
    }
    void persistSummaryToApi(nextSummary);
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.name) {
          setUserName(getCoreName(data.user.name));
        }
      })
      .catch(() => {});

    let localData: DashboardSummary | null = null;
    try {
      const raw = localStorage.getItem(getTodayStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.water && parsed?.medication) {
          localData = {
            water: {
              current: Number(parsed.water.current ?? DEFAULT_SUMMARY.water.current),
              target: Number(parsed.water.target ?? DEFAULT_SUMMARY.water.target),
            },
            medication: {
              taken: Number(parsed.medication.taken ?? DEFAULT_SUMMARY.medication.taken),
              total: Number(parsed.medication.total ?? DEFAULT_SUMMARY.medication.total),
            },
          };
        }
      }
    } catch {
      // Abaikan error parse lokal
    }

    fetch('/api/dashboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && !data.error && data.water && data.medication) {
          const apiSummary: DashboardSummary = {
            water: {
              current: Number(data.water.current ?? localData?.water.current ?? 850),
              target: Number(data.water.target ?? localData?.water.target ?? 2000),
            },
            medication: {
              taken: Number(data.medication.taken ?? localData?.medication.taken ?? 1),
              total: Number(data.medication.total ?? localData?.medication.total ?? 2),
            },
          };
          setSummary(apiSummary);
        } else if (localData) {
          setSummary(localData);
        }
      })
      .catch(() => {
        if (localData) {
          setSummary(localData);
        }
      });
  }, []);

  const handleQuickAddWater = (amountMl = 250) => {
    const nextCurrent = Math.max(0, summary.water.current + amountMl);
    applySummaryUpdate({
      ...summary,
      water: { ...summary.water, current: nextCurrent },
    });
  };

  const openWaterEditor = () => {
    setWaterCurrentInput(String(summary.water.current));
    setWaterTargetInput(String(summary.water.target));
    setEditingWater(true);
  };

  const saveWaterEditor = () => {
    const nextCurrent = Math.max(0, Number.parseInt(waterCurrentInput, 10) || 0);
    const nextTarget = Math.max(250, Number.parseInt(waterTargetInput, 10) || 2000);
    applySummaryUpdate({
      ...summary,
      water: { current: nextCurrent, target: nextTarget },
    });
    setEditingWater(false);
  };

  const handleQuickAddDose = () => {
    const nextTaken =
      summary.medication.taken >= summary.medication.total
        ? 0
        : summary.medication.taken + 1;
    applySummaryUpdate({
      ...summary,
      medication: { ...summary.medication, taken: nextTaken },
    });
  };

  const openMedEditor = () => {
    setMedTakenInput(String(summary.medication.taken));
    setMedTotalInput(String(summary.medication.total));
    setEditingMed(true);
  };

  const saveMedEditor = () => {
    const nextTotal = Math.max(1, Number.parseInt(medTotalInput, 10) || 1);
    const rawTaken = Math.max(0, Number.parseInt(medTakenInput, 10) || 0);
    const nextTaken = Math.min(rawTaken, nextTotal);
    applySummaryUpdate({
      ...summary,
      medication: { taken: nextTaken, total: nextTotal },
    });
    setEditingMed(false);
  };

  const mainMenus = [
    { title: 'Minum Air', href: '/water', icon: GlassWater, bg: 'bg-blue-50 text-blue-500' },
    { title: 'Catatan Urine', href: '/urinary', icon: Droplet, bg: 'bg-purple-50 text-purple-500' },
    { title: 'Pengingat Obat', href: '/medication', icon: Pill, bg: 'bg-pink-50 text-pink-500' },
    { title: 'Kesehatan Wanita', href: '/womens-health', icon: Flower2, bg: 'bg-rose-50 text-rose-500' },
    { title: 'Edukasi Kesehatan', href: '/education', icon: BookOpen, bg: 'bg-indigo-50 text-indigo-500' },
    { title: 'Riwayat', href: '/history', icon: History, bg: 'bg-teal-50 text-teal-600' },
    { title: 'Profil', href: '/profile', icon: User, bg: 'bg-violet-50 text-violet-500' },
  ];

  return (
    <div className="p-5 space-y-5">
      {/* Header Brand */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-pink-200/70 flex items-center justify-center text-[#B85D7A]">
            <Flower2 size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#9C4260] leading-tight">Vylora Care</h1>
            <p className="text-[11px] text-gray-500">Your Health, Your Care, Your Confidence.</p>
          </div>
        </div>
      </div>

      {/* Greeting Banner */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Hai, {userName}!</h2>
        <p className="text-xs text-gray-500 mb-3">Yuk jaga kesehatanmu hari ini ✨</p>

        <div className="bg-gradient-to-r from-[#F9DCE5] to-[#F4D0DC] rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <h3 className="font-semibold text-[#8A3652] text-sm">Kesehatanmu hari ini</h3>
            <p className="text-xs text-[#A34D69] mt-0.5">Tetap semangat, kamu hebat!</p>
          </div>
          <Flower2 size={42} className="text-[#C76B88] opacity-80" />
        </div>
      </div>

      {/* Ringkasan Hari Ini */}
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2.5">Ringkasan Hari Ini</h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Card Minum Air */}
          <div className="bg-white/90 p-3.5 rounded-2xl shadow-sm border border-pink-50 flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                <div className="flex items-center gap-2">
                  <Droplet size={15} className="text-blue-500" />
                  <span>Minum Air</span>
                </div>
                <button
                  type="button"
                  onClick={openWaterEditor}
                  aria-label="Edit Minum Air"
                  className="p-1 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition"
                >
                  <Pencil size={12} />
                </button>
              </div>

              {editingWater ? (
                <div className="space-y-1.5 mt-1.5">
                  <div className="flex items-center gap-1 text-[11px]">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={waterCurrentInput}
                      onChange={(e) => setWaterCurrentInput(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-blue-200 text-slate-800 font-semibold text-xs focus:outline-none"
                      placeholder="ml"
                    />
                    <span className="text-gray-400">/</span>
                    <input
                      type="number"
                      min={250}
                      step={100}
                      value={waterTargetInput}
                      onChange={(e) => setWaterTargetInput(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-blue-200 text-slate-800 text-xs focus:outline-none"
                      placeholder="target"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingWater(false)}
                      className="p-1 rounded-md bg-gray-100 text-gray-500 hover:bg-gray-200"
                    >
                      <X size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={saveWaterEditor}
                      className="p-1 rounded-md bg-blue-500 text-white hover:bg-blue-600"
                    >
                      <Check size={12} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-slate-800">
                  {summary.water.current}{' '}
                  <span className="text-xs font-normal text-gray-400">
                    / {summary.water.target} ml
                  </span>
                </p>
              )}
            </div>

            {!editingWater && (
              <button
                type="button"
                onClick={() => handleQuickAddWater(250)}
                className="w-full py-1 px-2 rounded-xl bg-blue-50 text-blue-600 text-[11px] font-semibold flex items-center justify-center gap-1 hover:bg-blue-100 transition"
              >
                <Plus size={12} />
                <span>250 ml</span>
              </button>
            )}
          </div>

          {/* Card Obat */}
          <div className="bg-white/90 p-3.5 rounded-2xl shadow-sm border border-pink-50 flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                <div className="flex items-center gap-2">
                  <Pill size={15} className="text-rose-400" />
                  <span>Obat</span>
                </div>
                <button
                  type="button"
                  onClick={openMedEditor}
                  aria-label="Edit Dosis Obat"
                  className="p-1 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition"
                >
                  <Pencil size={12} />
                </button>
              </div>

              {editingMed ? (
                <div className="space-y-1.5 mt-1.5">
                  <div className="flex items-center gap-1 text-[11px]">
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={medTakenInput}
                      onChange={(e) => setMedTakenInput(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-rose-200 text-slate-800 font-semibold text-xs focus:outline-none"
                      placeholder="minum"
                    />
                    <span className="text-gray-400">/</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={medTotalInput}
                      onChange={(e) => setMedTotalInput(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-rose-200 text-slate-800 text-xs focus:outline-none"
                      placeholder="total"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingMed(false)}
                      className="p-1 rounded-md bg-gray-100 text-gray-500 hover:bg-gray-200"
                    >
                      <X size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={saveMedEditor}
                      className="p-1 rounded-md bg-rose-500 text-white hover:bg-rose-600"
                    >
                      <Check size={12} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-slate-800">
                  {summary.medication.taken}{' '}
                  <span className="text-xs font-normal text-gray-400">
                    / {summary.medication.total} dosis
                  </span>
                </p>
              )}
            </div>

            {!editingMed && (
              <button
                type="button"
                onClick={handleQuickAddDose}
                className="w-full py-1 px-2 rounded-xl bg-rose-50 text-rose-600 text-[11px] font-semibold flex items-center justify-center gap-1 hover:bg-rose-100 transition"
              >
                <Plus size={12} />
                <span>Dosis</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menu Utama */}
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2.5">Menu Utama</h3>
        <div className="grid grid-cols-4 gap-2.5">
          {mainMenus.map((menu) => {
            const Icon = menu.icon;
            return (
              <Link
                key={menu.title}
                href={menu.href}
                className="bg-white/90 p-2.5 rounded-2xl shadow-sm border border-pink-50/80 flex flex-col items-center text-center gap-1.5 hover:scale-[1.02] transition"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${menu.bg}`}>
                  <Icon size={20} />
                </div>
                <span className="text-[10px] font-medium text-slate-600 leading-tight">{menu.title}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}