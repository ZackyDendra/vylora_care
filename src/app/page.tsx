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
  ChevronRight,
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

function CatEars({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 16"
      aria-hidden="true"
      className={`pointer-events-none h-3.5 w-11 ${className}`}
    >
      <path
        d="M6 15 L14 2 L24 15 Z M40 15 L50 2 L58 15 Z"
        fill="currentColor"
      />
    </svg>
  );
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

  const coreMenus = [
    {
      title: 'Minum Air',
      href: '/water',
      icon: GlassWater,
      badge: 'bg-sky-100 text-sky-800 ring-1 ring-sky-300/80',
    },
    {
      title: 'Catatan Urine',
      href: '/urinary',
      icon: Droplet,
      badge: 'bg-violet-100 text-violet-800 ring-1 ring-violet-300/80',
    },
    {
      title: 'Pengingat Obat',
      href: '/medication',
      icon: Pill,
      badge: 'bg-rose-100 text-rose-800 ring-1 ring-rose-300/80',
    },
    {
      title: 'Kesehatan Wanita',
      href: '/womens-health',
      icon: Flower2,
      badge: 'bg-pink-100 text-pink-800 ring-1 ring-pink-300/80',
    },
    {
      title: 'Edukasi',
      href: '/education',
      icon: BookOpen,
      badge: 'bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300/80',
    },
    {
      title: 'Riwayat',
      href: '/history',
      icon: History,
      badge: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300/80',
    },
  ];

  return (
    <div className="p-5 pb-24 space-y-5">
      {/* Header Brand */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-pink-200/80 ring-1 ring-pink-300/70 flex items-center justify-center text-[#9C4260]">
            <Flower2 size={24} strokeWidth={2.4} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#9C4260] leading-tight">Vylora Care</h1>
            <p className="text-[11px] text-slate-600">Your Health, Your Care, Your Confidence.</p>
          </div>
        </div>
      </div>

      {/* Greeting Banner */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Hai, {userName}!</h2>
        <p className="text-xs text-slate-600 mb-3">Yuk jaga kesehatanmu hari ini ✨</p>

        <div className="bg-gradient-to-r from-[#F7CEDC] to-[#EFC0D1] rounded-2xl p-4 flex items-center justify-between shadow-sm ring-1 ring-rose-200/70">
          <div>
            <h3 className="font-bold text-[#7C2C48] text-sm">Kesehatanmu hari ini</h3>
            <p className="text-xs text-[#9C4260] mt-0.5 font-medium">Tetap semangat, kamu hebat!</p>
          </div>
          <Flower2 size={44} strokeWidth={2.2} className="text-[#9C4260]/85 shrink-0" />
        </div>
      </div>

      {/* Ringkasan Hari Ini */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#7C2C48]">Ringkasan Hari Ini</h3>
          <span className="text-[11px] font-semibold text-[#B85D7A]">Target harian 🐾</span>
        </div>

        <div className="grid grid-cols-2 gap-3.5 pt-4 px-3 pb-3.5 rounded-3xl bg-gradient-to-b from-[#F9C7DC] to-[#F2B2CE] border-2 border-[#DF6898] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
          {/* Card Minum Air */}
          <div className="group relative bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-3.5 rounded-2xl border-2 border-[#E67AA6] shadow-[0_4px_12px_-4px_rgba(156,42,92,0.35)] flex flex-col justify-between gap-2.5 transition">
            <CatEars className="absolute -top-3 left-3 text-[#E67AA6] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[#C9487C]" />
            <div>
              <div className="flex items-center justify-between text-xs text-[#5C1D35] mb-1.5">
                <div className="flex items-center gap-2 font-bold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-100 text-sky-700 ring-1 ring-sky-300/80">
                    <Droplet size={14} strokeWidth={2.5} />
                  </span>
                  <span>Minum Air</span>
                </div>
                <button
                  type="button"
                  onClick={openWaterEditor}
                  aria-label="Edit Minum Air"
                  className="p-1.5 rounded-lg text-[#9C4260] hover:text-[#5C1D35] hover:bg-[#F9C6DC]/70 transition"
                >
                  <Pencil size={13} strokeWidth={2.4} />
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
                      className="w-full px-2 py-1 rounded-lg border border-[#DF6898] bg-white text-slate-900 font-semibold text-xs focus:outline-none"
                      placeholder="ml"
                    />
                    <span className="text-[#9C4260]">/</span>
                    <input
                      type="number"
                      min={250}
                      step={100}
                      value={waterTargetInput}
                      onChange={(e) => setWaterTargetInput(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-[#DF6898] bg-white text-slate-900 text-xs focus:outline-none"
                      placeholder="target"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingWater(false)}
                      className="p-1 rounded-md bg-white text-[#7C2C48] border border-[#E67AA6]"
                    >
                      <X size={13} strokeWidth={2.4} />
                    </button>
                    <button
                      type="button"
                      onClick={saveWaterEditor}
                      className="p-1 rounded-md bg-[#C9487C] text-white hover:bg-[#B83B6D]"
                    >
                      <Check size={13} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-base font-bold text-[#4A152A]">
                  {summary.water.current}{' '}
                  <span className="text-xs font-semibold text-[#9C4260]">
                    / {summary.water.target} ml
                  </span>
                </p>
              )}
            </div>

            {!editingWater && (
              <button
                type="button"
                onClick={() => handleQuickAddWater(250)}
                className="w-full py-1.5 px-2.5 rounded-xl bg-[#F9C6DC] text-[#7C2C48] ring-1 ring-[#E06D9B]/70 text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#F4B0CE] active:scale-[0.98] transition"
              >
                <Plus size={14} strokeWidth={2.6} />
                <span>250 ml</span>
              </button>
            )}
          </div>

          {/* Card Obat */}
          <div className="group relative bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-3.5 rounded-2xl border-2 border-[#E67AA6] shadow-[0_4px_12px_-4px_rgba(156,42,92,0.35)] flex flex-col justify-between gap-2.5 transition">
            <CatEars className="absolute -top-3 right-3 text-[#E67AA6] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[#C9487C]" />
            <div>
              <div className="flex items-center justify-between text-xs text-[#5C1D35] mb-1.5">
                <div className="flex items-center gap-2 font-bold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-100 text-rose-700 ring-1 ring-rose-300/80">
                    <Pill size={14} strokeWidth={2.5} />
                  </span>
                  <span>Obat</span>
                </div>
                <button
                  type="button"
                  onClick={openMedEditor}
                  aria-label="Edit Dosis Obat"
                  className="p-1.5 rounded-lg text-[#9C4260] hover:text-[#5C1D35] hover:bg-[#F9C6DC]/70 transition"
                >
                  <Pencil size={13} strokeWidth={2.4} />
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
                      className="w-full px-2 py-1 rounded-lg border border-[#DF6898] bg-white text-slate-900 font-semibold text-xs focus:outline-none"
                      placeholder="minum"
                    />
                    <span className="text-[#9C4260]">/</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={medTotalInput}
                      onChange={(e) => setMedTotalInput(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-[#DF6898] bg-white text-slate-900 text-xs focus:outline-none"
                      placeholder="total"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingMed(false)}
                      className="p-1 rounded-md bg-white text-[#7C2C48] border border-[#E67AA6]"
                    >
                      <X size={13} strokeWidth={2.4} />
                    </button>
                    <button
                      type="button"
                      onClick={saveMedEditor}
                      className="p-1 rounded-md bg-[#C9487C] text-white hover:bg-[#B83B6D]"
                    >
                      <Check size={13} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-base font-bold text-[#4A152A]">
                  {summary.medication.taken}{' '}
                  <span className="text-xs font-semibold text-[#9C4260]">
                    / {summary.medication.total} dosis
                  </span>
                </p>
              )}
            </div>

            {!editingMed && (
              <button
                type="button"
                onClick={handleQuickAddDose}
                className="w-full py-1.5 px-2.5 rounded-xl bg-[#F9C6DC] text-[#7C2C48] ring-1 ring-[#E06D9B]/70 text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#F4B0CE] active:scale-[0.98] transition"
              >
                <Plus size={14} strokeWidth={2.6} />
                <span>Dosis</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menu Utama */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#7C2C48]">Menu Utama</h3>
          <span className="text-[11px] font-semibold text-[#B85D7A]">Akses cepat 🐾</span>
        </div>

        <div className="grid grid-cols-2 gap-3.5 pt-5 px-3 pb-3.5 rounded-3xl bg-gradient-to-b from-[#F9C7DC] to-[#F2B2CE] border-2 border-[#DF6898] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
          {coreMenus.map((menu) => {
            const Icon = menu.icon;
            return (
              <Link
                key={menu.title}
                href={menu.href}
                className="group relative bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-3.5 rounded-2xl border-2 border-[#E67AA6] shadow-[0_4px_12px_-4px_rgba(156,42,92,0.35)] hover:border-[#C9487C] hover:-translate-y-0.5 active:scale-[0.98] flex items-center gap-3 transition"
              >
                <CatEars className="absolute -top-3 left-3 text-[#E67AA6] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[#C9487C]" />
                <div className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${menu.badge}`}>
                  <Icon size={22} strokeWidth={2.5} />
                </div>
                <span className="text-xs font-bold text-[#5C1D35] leading-snug">
                  {menu.title}
                </span>
              </Link>
            );
          })}

          <Link
            href="/profile"
            className="group relative col-span-2 bg-gradient-to-r from-[#FFE3EE] via-[#FFF7FA] to-[#FAD0E2] px-4 py-3.5 rounded-2xl border-2 border-[#D95B8E] shadow-[0_4px_12px_-4px_rgba(156,42,92,0.35)] hover:border-[#B83B6D] active:scale-[0.98] flex items-center justify-between transition"
          >
            <CatEars className="absolute -top-3 right-5 text-[#D95B8E] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[#B83B6D]" />
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center bg-[#F9C6DC] text-[#8A2650] ring-1 ring-[#E06D9B]/70">
                <User size={22} strokeWidth={2.5} />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-[#5C1D35]">Profil & Akun</p>
                <p className="text-[11px] text-[#9C4260]">Target harian & informasi pengguna</p>
              </div>
            </div>
            <ChevronRight size={18} strokeWidth={2.5} className="text-[#B83B6D] shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}