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

function CatFace3D({
  className = '',
  idSuffix = 'default',
}: {
  className?: string;
  idSuffix?: string;
}) {
  const coatGradId = `catCoat-${idSuffix}`;
  const innerEarId = `catEar-${idSuffix}`;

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

      <path
        d="M12 29 L19 30 M12.5 33.5 L19.5 33 M64 29 L57 30 M63.5 33.5 L56.5 33"
        stroke="#B85D7A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const [userName, setUserName] = useState<string>('Teman');
  const [summary, setSummary] = useState<DashboardSummary>(DEFAULT_SUMMARY);

  const [editingWater, setEditingWater] = useState(false);
  const [waterCurrentInput, setWaterCurrentInput] = useState('850');
  const [waterTargetInput, setWaterTargetInput] = useState('2000');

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
    <div className="px-4 pt-2.5 pb-16 space-y-2.5">
      {/* Header Brand */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-pink-200/80 ring-1 ring-pink-300/70 flex items-center justify-center text-[#9C4260]">
            <Flower2 size={18} strokeWidth={2.4} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#9C4260] leading-tight">Vylora Care</h1>
            <p className="text-[10px] text-slate-600 leading-none">Your Health, Your Care, Your Confidence.</p>
          </div>
        </div>
      </div>

      {/* Greeting Banner */}
      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <h2 className="text-base font-bold text-slate-900 leading-tight">Hai, {userName}!</h2>
          <p className="text-[10px] text-slate-600">Yuk jaga kesehatanmu hari ini</p>
        </div>

        <div className="bg-gradient-to-r from-[#F7CEDC] to-[#EFC0D1] rounded-2xl px-3 py-2 flex items-center justify-between shadow-2xs ring-1 ring-rose-200/70">
          <div>
            <h3 className="font-bold text-[#7C2C48] text-xs leading-tight">Kesehatanmu hari ini</h3>
            <p className="text-[10px] text-[#8A2650] mt-0.5 font-medium">Tetap semangat, kamu hebat!</p>
          </div>
          <div className="flex items-center gap-1.5">
            <CatFace3D idSuffix="banner" className="h-6 w-10" />
            <Flower2 size={26} strokeWidth={2.2} className="text-[#9C4260]/85 shrink-0" />
          </div>
        </div>
      </div>

      {/* Ringkasan Hari Ini (tanpa bingkai pink terluar) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <CatFace3D idSuffix="summary" className="h-4 w-7" />
            <h3 className="text-xs font-bold text-[#7C2C48]">Ringkasan Hari Ini</h3>
          </div>
          <span className="text-[10px] font-bold text-[#8A2650]">Target harian</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-2.5 rounded-2xl border border-[#E67AA6] shadow-2xs flex flex-col justify-between gap-1.5">
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#5C1D35] mb-0.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-sky-100 text-sky-700">
                    <Droplet size={12} strokeWidth={2.5} />
                  </span>
                  <span>Minum Air</span>
                </div>
                <button
                  type="button"
                  onClick={openWaterEditor}
                  aria-label="Edit Minum Air"
                  className="p-0.5 rounded-md text-[#8A2650] hover:bg-[#F9C6DC]/60 transition"
                >
                  <Pencil size={11} strokeWidth={2.4} />
                </button>
              </div>

              {editingWater ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[11px]">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={waterCurrentInput}
                      onChange={(e) => setWaterCurrentInput(e.target.value)}
                      className="w-full px-1.5 py-0.5 rounded-md border border-[#DF6898] bg-white text-slate-900 font-semibold text-xs"
                    />
                    <span className="text-[#8A2650]">/</span>
                    <input
                      type="number"
                      min={250}
                      step={100}
                      value={waterTargetInput}
                      onChange={(e) => setWaterTargetInput(e.target.value)}
                      className="w-full px-1.5 py-0.5 rounded-md border border-[#DF6898] bg-white text-slate-900 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingWater(false)}
                      className="p-0.5 rounded bg-white text-[#7C2C48] border border-[#E67AA6]"
                    >
                      <X size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={saveWaterEditor}
                      className="p-0.5 rounded bg-[#C9487C] text-white"
                    >
                      <Check size={11} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-[#4A152A] leading-tight">
                  {summary.water.current}{' '}
                  <span className="text-[10px] font-semibold text-[#8A2650]">
                    / {summary.water.target} ml
                  </span>
                </p>
              )}
            </div>

            {!editingWater && (
              <button
                type="button"
                onClick={() => handleQuickAddWater(250)}
                className="w-full py-1 px-2 rounded-lg bg-[#F9C6DC] text-[#7C2C48] text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#F4B0CE] active:scale-[0.98] transition"
              >
                <Plus size={11} strokeWidth={2.6} />
                <span>250 ml</span>
              </button>
            )}
          </div>

          <div className="bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-2.5 rounded-2xl border border-[#E67AA6] shadow-2xs flex flex-col justify-between gap-1.5">
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#5C1D35] mb-0.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-rose-100 text-rose-700">
                    <Pill size={12} strokeWidth={2.5} />
                  </span>
                  <span>Obat</span>
                </div>
                <button
                  type="button"
                  onClick={openMedEditor}
                  aria-label="Edit Dosis Obat"
                  className="p-0.5 rounded-md text-[#8A2650] hover:bg-[#F9C6DC]/60 transition"
                >
                  <Pencil size={11} strokeWidth={2.4} />
                </button>
              </div>

              {editingMed ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[11px]">
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={medTakenInput}
                      onChange={(e) => setMedTakenInput(e.target.value)}
                      className="w-full px-1.5 py-0.5 rounded-md border border-[#DF6898] bg-white text-slate-900 font-semibold text-xs"
                    />
                    <span className="text-[#8A2650]">/</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={medTotalInput}
                      onChange={(e) => setMedTotalInput(e.target.value)}
                      className="w-full px-1.5 py-0.5 rounded-md border border-[#DF6898] bg-white text-slate-900 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingMed(false)}
                      className="p-0.5 rounded bg-white text-[#7C2C48] border border-[#E67AA6]"
                    >
                      <X size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={saveMedEditor}
                      className="p-0.5 rounded bg-[#C9487C] text-white"
                    >
                      <Check size={11} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-[#4A152A] leading-tight">
                  {summary.medication.taken}{' '}
                  <span className="text-[10px] font-semibold text-[#8A2650]">
                    / {summary.medication.total} dosis
                  </span>
                </p>
              )}
            </div>

            {!editingMed && (
              <button
                type="button"
                onClick={handleQuickAddDose}
                className="w-full py-1 px-2 rounded-lg bg-[#F9C6DC] text-[#7C2C48] text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#F4B0CE] active:scale-[0.98] transition"
              >
                <Plus size={11} strokeWidth={2.6} />
                <span>Dosis</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menu Utama (tanpa bingkai pink terluar) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <CatFace3D idSuffix="menu" className="h-4 w-7" />
            <h3 className="text-xs font-bold text-[#7C2C48]">Menu Utama</h3>
          </div>
          <span className="text-[10px] font-bold text-[#8A2650]">Akses cepat</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {coreMenus.map((menu) => {
            const Icon = menu.icon;
            return (
              <Link
                key={menu.title}
                href={menu.href}
                className="bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] px-2.5 py-2 rounded-2xl border border-[#E67AA6] shadow-2xs hover:border-[#C9487C] active:scale-[0.98] flex items-center gap-2 transition"
              >
                <div className={`w-8 h-8 shrink-0 rounded-xl flex items-center justify-center ${menu.badge}`}>
                  <Icon size={16} strokeWidth={2.4} />
                </div>
                <span className="text-[11px] font-bold text-[#5C1D35] leading-tight">
                  {menu.title}
                </span>
              </Link>
            );
          })}

          <Link
            href="/profile"
            className="col-span-2 bg-gradient-to-r from-[#FFE3EE] via-[#FFF7FA] to-[#FAD0E2] px-3 py-2 rounded-2xl border border-[#D95B8E] shadow-2xs hover:border-[#B83B6D] active:scale-[0.98] flex items-center justify-between transition"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 shrink-0 rounded-xl flex items-center justify-center bg-[#F9C6DC] text-[#8A2650]">
                <User size={16} strokeWidth={2.4} />
              </div>
              <div className="text-left">
                <p className="text-[11px] font-bold text-[#5C1D35] leading-tight">Profil & Akun</p>
                <p className="text-[10px] font-medium text-[#8A2650] leading-tight">Target harian & informasi pengguna</p>
              </div>
            </div>
            <ChevronRight size={15} strokeWidth={2.4} className="text-[#B83B6D] shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}