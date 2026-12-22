'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Check, X, ChevronRight } from 'lucide-react';

interface DashboardSummary {
  water: { current: number; target: number };
  medication: { taken: number; total: number };
}

const DEFAULT_SUMMARY: DashboardSummary = {
  water: { current: 850, target: 2000 },
  medication: { taken: 1, total: 2 },
};

type MenuIcon3DKey =
  | 'water'
  | 'urinary'
  | 'medication'
  | 'womens'
  | 'education'
  | 'history'
  | 'profile';

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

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

function Icon3D({ kind, sizeClass = 'h-7 w-7' }: { kind: MenuIcon3DKey; sizeClass?: string }) {
  if (kind === 'water') {
    return (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(2,132,199,0.3)]`}
      >
        <defs>
          <linearGradient id="vyloraWater3d" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
        </defs>
        <path
          d="M18 5 C18 5 8.5 16.3 8.5 23.2 C8.5 28.5 12.7 32 18 32 C23.3 32 27.5 28.5 27.5 23.2 C27.5 16.3 18 5 18 5 Z"
          fill="url(#vyloraWater3d)"
        />
        <ellipse
          cx="14.5"
          cy="21"
          rx="2.3"
          ry="4.4"
          transform="rotate(-18 14.5 21)"
          fill="#E0F2FE"
          opacity="0.85"
        />
      </svg>
    );
  }

  if (kind === 'urinary') {
    return (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(124,58,237,0.3)]`}
      >
        <defs>
          <linearGradient id="vyloraUrine3d" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
        </defs>
        <path
          d="M18 5.5 C18 5.5 9.5 16.2 9.5 23 C9.5 28.2 13.3 31.5 18 31.5 C22.7 31.5 26.5 28.2 26.5 23 C26.5 16.2 18 5.5 18 5.5 Z"
          fill="url(#vyloraUrine3d)"
        />
        <circle cx="15" cy="22.5" r="2.6" fill="#F5F3FF" opacity="0.8" />
      </svg>
    );
  }

  if (kind === 'medication') {
    return (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(225,29,72,0.3)]`}
      >
        <defs>
          <linearGradient id="vyloraPillTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
          <linearGradient id="vyloraPillBot" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FECDD3" />
          </linearGradient>
        </defs>
        <g transform="rotate(-38 18 18)">
          <rect x="6" y="12" width="12" height="12" rx="6" fill="url(#vyloraPillTop)" />
          <rect
            x="18"
            y="12"
            width="12"
            height="12"
            rx="6"
            fill="url(#vyloraPillBot)"
            stroke="#FDA4AF"
            strokeWidth="1"
          />
          <path d="M10.5 15.2 h4" stroke="#FFE4E6" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (kind === 'womens') {
    return (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(219,39,119,0.3)]`}
      >
        <defs>
          <linearGradient id="vyloraPetal3d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBCFE8" />
            <stop offset="60%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#9D174D" />
          </linearGradient>
        </defs>
        <circle cx="18" cy="10.5" r="5.5" fill="url(#vyloraPetal3d)" />
        <circle cx="25.2" cy="15.8" r="5.5" fill="url(#vyloraPetal3d)" />
        <circle cx="22.4" cy="24.5" r="5.5" fill="url(#vyloraPetal3d)" />
        <circle cx="13.6" cy="24.5" r="5.5" fill="url(#vyloraPetal3d)" />
        <circle cx="10.8" cy="15.8" r="5.5" fill="url(#vyloraPetal3d)" />
        <circle cx="18" cy="18" r="4.6" fill="#FDE047" />
      </svg>
    );
  }

  if (kind === 'education') {
    return (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(37,99,235,0.3)]`}
      >
        <defs>
          <linearGradient id="vyloraBook3d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <path
          d="M18 10.5 C14.5 7.8 10.5 7.4 6.5 8.2 V26.5 C10.5 25.7 14.5 26.2 18 29 C21.5 26.2 25.5 25.7 29.5 26.5 V8.2 C25.5 7.4 21.5 7.8 18 10.5 Z"
          fill="url(#vyloraBook3d)"
        />
        <path d="M18 10.5 V29" stroke="#DBEAFE" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'history') {
    return (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(5,150,105,0.3)]`}
      >
        <defs>
          <linearGradient id="vyloraClock3d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="65%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <circle cx="18.5" cy="18.5" r="10.5" fill="url(#vyloraClock3d)" />
        <circle cx="18.5" cy="18.5" r="7.2" fill="#ECFDF5" />
        <path
          d="M18.5 14 v4.8 l3.3 1.9"
          fill="none"
          stroke="#065F46"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(156,42,92,0.3)]`}
    >
      <defs>
        <linearGradient id="vyloraUser3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9A8D4" />
          <stop offset="60%" stopColor="#DB2777" />
          <stop offset="100%" stopColor="#831843" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="12.5" r="5.3" fill="url(#vyloraUser3d)" />
      <path
        d="M8.5 28.5 C8.5 23.7 12.7 20.5 18 20.5 C23.3 20.5 27.5 23.7 27.5 28.5 C27.5 29.5 26.7 30.3 25.7 30.3 H10.3 C9.3 30.3 8.5 29.5 8.5 28.5 Z"
        fill="url(#vyloraUser3d)"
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

  const coreMenus: { title: string; href: string; iconKey: MenuIcon3DKey; badge: string }[] = [
    {
      title: 'Minum Air',
      href: '/water',
      iconKey: 'water',
      badge: 'bg-sky-50 ring-1 ring-sky-200/90',
    },
    {
      title: 'Catatan Urine',
      href: '/urinary',
      iconKey: 'urinary',
      badge: 'bg-violet-50 ring-1 ring-violet-200/90',
    },
    {
      title: 'Pengingat Obat',
      href: '/medication',
      iconKey: 'medication',
      badge: 'bg-rose-50 ring-1 ring-rose-200/90',
    },
    {
      title: 'Kesehatan Wanita',
      href: '/womens-health',
      iconKey: 'womens',
      badge: 'bg-pink-50 ring-1 ring-pink-200/90',
    },
    {
      title: 'Edukasi',
      href: '/education',
      iconKey: 'education',
      badge: 'bg-blue-50 ring-1 ring-blue-200/90',
    },
    {
      title: 'Riwayat',
      href: '/history',
      iconKey: 'history',
      badge: 'bg-emerald-50 ring-1 ring-emerald-200/90',
    },
  ];

  return (
    <div
      style={CUTE_FONT_STYLE}
      className="flex min-h-[calc(100dvh-74px)] flex-col justify-between px-4 pt-3.5 pb-24 tracking-wide"
    >
      {/* Header + Greeting */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#FFE4EF] to-[#F9C6DC] shadow-xs ring-1 ring-pink-300/80">
              <Icon3D kind="womens" sizeClass="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-[#9C4260]">Vylora Care</h1>
              <p className="text-[11px] font-medium leading-tight text-slate-600">
                Your Health, Your Care, Your Confidence.
              </p>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between pr-1">
            <h2 className="pl-4 text-lg font-bold leading-tight text-slate-900">
              Hai, {userName}!
            </h2>
            <p className="text-[11px] font-medium text-slate-600">Yuk jaga kesehatanmu hari ini</p>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#F7CEDC] to-[#EFC0D1] px-4 py-3 shadow-xs ring-1 ring-rose-200/70">
            <div>
              <h3 className="text-sm font-bold leading-tight text-[#7C2C48]">
                Kesehatanmu hari ini
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#8A2650]">
                Tetap semangat, kamu hebat!
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <CatFace3D idSuffix="banner" className="h-8 w-12" />
              <Icon3D kind="womens" sizeClass="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Hari Ini */}
      <div className="my-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <CatFace3D idSuffix="summary" className="h-5 w-8" />
            <h3 className="text-sm font-bold text-[#7C2C48]">Ringkasan Hari Ini</h3>
          </div>
          <span className="text-[11px] font-bold text-[#8A2650]">Target harian</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Card Minum Air */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-3 shadow-2xs">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-[#5C1D35]">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-50 ring-1 ring-sky-200/80">
                    <Icon3D kind="water" sizeClass="h-4 w-4" />
                  </span>
                  <span>Minum Air</span>
                </div>
                <button
                  type="button"
                  onClick={openWaterEditor}
                  aria-label="Edit Minum Air"
                  className="rounded-md p-1 text-[#8A2650] transition hover:bg-[#F9C6DC]/60"
                >
                  <Pencil size={13} strokeWidth={2.4} />
                </button>
              </div>

              {editingWater ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-xs">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={waterCurrentInput}
                      onChange={(e) => setWaterCurrentInput(e.target.value)}
                      className="w-full rounded-md border border-[#DF6898] bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                    />
                    <span className="text-[#8A2650]">/</span>
                    <input
                      type="number"
                      min={250}
                      step={100}
                      value={waterTargetInput}
                      onChange={(e) => setWaterTargetInput(e.target.value)}
                      className="w-full rounded-md border border-[#DF6898] bg-white px-2 py-1 text-xs text-slate-900"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingWater(false)}
                      className="rounded border border-[#E67AA6] bg-white p-1 text-[#7C2C48]"
                    >
                      <X size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={saveWaterEditor}
                      className="rounded bg-[#C9487C] p-1 text-white"
                    >
                      <Check size={12} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-base font-bold leading-tight text-[#4A152A]">
                  {summary.water.current}{' '}
                  <span className="text-xs font-semibold text-[#8A2650]">
                    / {summary.water.target} ml
                  </span>
                </p>
              )}
            </div>

            {!editingWater && (
              <button
                type="button"
                onClick={() => handleQuickAddWater(250)}
                className="flex w-full items-center justify-center gap-1 rounded-xl bg-[#F9C6DC] px-2.5 py-2 text-xs font-bold text-[#7C2C48] transition hover:bg-[#F4B0CE] active:scale-[0.98]"
              >
                <Plus size={13} strokeWidth={2.6} />
                <span>250 ml</span>
              </button>
            )}
          </div>

          {/* Card Obat */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] p-3 shadow-2xs">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-[#5C1D35]">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 ring-1 ring-rose-200/80">
                    <Icon3D kind="medication" sizeClass="h-4 w-4" />
                  </span>
                  <span>Obat</span>
                </div>
                <button
                  type="button"
                  onClick={openMedEditor}
                  aria-label="Edit Dosis Obat"
                  className="rounded-md p-1 text-[#8A2650] transition hover:bg-[#F9C6DC]/60"
                >
                  <Pencil size={13} strokeWidth={2.4} />
                </button>
              </div>

              {editingMed ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-xs">
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={medTakenInput}
                      onChange={(e) => setMedTakenInput(e.target.value)}
                      className="w-full rounded-md border border-[#DF6898] bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                    />
                    <span className="text-[#8A2650]">/</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={medTotalInput}
                      onChange={(e) => setMedTotalInput(e.target.value)}
                      className="w-full rounded-md border border-[#DF6898] bg-white px-2 py-1 text-xs text-slate-900"
                    />
                  </div>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingMed(false)}
                      className="rounded border border-[#E67AA6] bg-white p-1 text-[#7C2C48]"
                    >
                      <X size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={saveMedEditor}
                      className="rounded bg-[#C9487C] p-1 text-white"
                    >
                      <Check size={12} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-base font-bold leading-tight text-[#4A152A]">
                  {summary.medication.taken}{' '}
                  <span className="text-xs font-semibold text-[#8A2650]">
                    / {summary.medication.total} dosis
                  </span>
                </p>
              )}
            </div>

            {!editingMed && (
              <button
                type="button"
                onClick={handleQuickAddDose}
                className="flex w-full items-center justify-center gap-1 rounded-xl bg-[#F9C6DC] px-2.5 py-2 text-xs font-bold text-[#7C2C48] transition hover:bg-[#F4B0CE] active:scale-[0.98]"
              >
                <Plus size={13} strokeWidth={2.6} />
                <span>Dosis</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menu Utama + Profil */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <CatFace3D idSuffix="menu" className="h-5 w-8" />
            <h3 className="text-sm font-bold text-[#7C2C48]">Menu Utama</h3>
          </div>
          <span className="text-[11px] font-bold text-[#8A2650]">Akses cepat</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {coreMenus.map((menu) => (
            <Link
              key={menu.title}
              href={menu.href}
              className="flex items-center gap-2.5 rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF7FA] via-white to-[#FFE4EF] px-3 py-3 shadow-2xs transition hover:border-[#C9487C] active:scale-[0.98]"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${menu.badge}`}
              >
                <Icon3D kind={menu.iconKey} sizeClass="h-6 w-6" />
              </div>
              <span className="text-xs font-bold leading-tight text-[#5C1D35]">
                {menu.title}
              </span>
            </Link>
          ))}

          <Link
            href="/profile"
            className="col-span-2 flex items-center justify-between rounded-2xl border border-[#D95B8E] bg-gradient-to-r from-[#FFE3EE] via-[#FFF7FA] to-[#FAD0E2] px-3.5 py-3 shadow-2xs transition hover:border-[#B83B6D] active:scale-[0.98]"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F9C6DC] ring-1 ring-[#E06D9B]/60">
                <Icon3D kind="profile" sizeClass="h-6 w-6" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold leading-tight text-[#5C1D35]">Profil & Akun</p>
                <p className="text-[11px] font-medium leading-tight text-[#8A2650]">
                  Target harian & informasi pengguna
                </p>
              </div>
            </div>
            <ChevronRight size={17} strokeWidth={2.4} className="shrink-0 text-[#B83B6D]" />
          </Link>
        </div>
      </div>
    </div>
  );
}