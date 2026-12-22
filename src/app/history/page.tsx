'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  RefreshCw,
  Trash2,
  Check,
  X,
  Search,
  Sparkles,
} from 'lucide-react';

type HistoryCategory = 'all' | 'medication' | 'water' | 'urinary' | 'womens';

interface HistoryItem {
  id: string;
  category: Exclude<HistoryCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle?: string;
  recordedAt: string;
  raw: Record<string, unknown>;
}

const LOCAL_HISTORY_KEY = 'vylora_history_local_v1';
const HISTORY_SYNC_EVENT = 'vylora_history_updated';

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const FILTER_TABS: { key: HistoryCategory; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'medication', label: 'Obat' },
  { key: 'water', label: 'Air' },
  { key: 'urinary', label: 'Urin' },
  { key: 'womens', label: 'Kesehatan' },
];

function formatDateTime(value: unknown): string {
  if (!value) return '-';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function inferCategory(row: Record<string, unknown>): Exclude<HistoryCategory, 'all'> {
  const rawType = String(
    row.category ?? row.type ?? row.kind ?? row.source ?? ''
  ).toLowerCase();

  if (rawType.includes('med') || rawType.includes('obat') || rawType.includes('pill')) {
    return 'medication';
  }
  if (rawType.includes('urin') || rawType.includes('pee') || rawType.includes('bladder')) {
    return 'urinary';
  }
  if (
    rawType.includes('women') ||
    rawType.includes('wanita') ||
    rawType.includes('cycle') ||
    rawType.includes('haid') ||
    rawType.includes('keputihan')
  ) {
    return 'womens';
  }
  if (rawType.includes('water') || rawType.includes('air') || rawType.includes('drink')) {
    return 'water';
  }

  const title = String(row.title ?? row.label ?? row.name ?? '').toLowerCase();
  if (title.includes('obat') || title.includes('dosis') || title.includes('minum')) {
    return 'medication';
  }
  if (title.includes('urin')) return 'urinary';
  if (title.includes('wanita') || title.includes('haid') || title.includes('keputihan')) {
    return 'womens';
  }
  return 'water';
}

function normalizeHistoryRows(payload: unknown): HistoryItem[] {
  const sourceArray = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { items?: unknown[] })?.items)
      ? (payload as { items: unknown[] }).items
      : Array.isArray((payload as { data?: unknown[] })?.data)
        ? (payload as { data: unknown[] }).data
        : Array.isArray((payload as { history?: unknown[] })?.history)
          ? (payload as { history: unknown[] }).history
          : [];

  return sourceArray
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((row, idx) => {
      const category = inferCategory(row);
      const labelMap: Record<Exclude<HistoryCategory, 'all'>, string> = {
        medication: 'Obat',
        water: 'Air',
        urinary: 'Urin',
        womens: 'Kesehatan',
      };

      const amountMl = row.amount_ml ?? row.amountMl ?? row.volume_ml;
      const defaultTitle =
        category === 'water'
          ? `Minum Air${amountMl ? ` ${amountMl} ml` : ''}`
          : category === 'medication'
            ? 'Catatan Obat'
            : category === 'urinary'
              ? 'Catatan Urine'
              : 'Catatan Kesehatan Wanita';

      const id = String(
        row.id ??
          row.uuid ??
          row._id ??
          `${category}-${String(row.created_at ?? row.recorded_at ?? row.timestamp ?? idx)}-${idx}`
      );

      const subtitle =
        typeof row.note === 'string' && row.note.trim()
          ? row.note.trim()
          : typeof row.notes === 'string' && row.notes.trim()
            ? row.notes.trim()
            : typeof row.color === 'string' && row.color.trim()
              ? `Warna: ${row.color.trim()}`
              : undefined;

      return {
        id,
        category,
        categoryLabel: labelMap[category],
        title: String(row.title ?? row.label ?? row.name ?? defaultTitle),
        subtitle,
        recordedAt: formatDateTime(
          row.recorded_at ?? row.created_at ?? row.timestamp ?? row.date
        ),
        raw: row,
      };
    });
}

function readLocalHistoryItems(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
    if (!raw) return [];
    return normalizeHistoryRows(JSON.parse(raw));
  } catch {
    return [];
  }
}

function removeLocalHistoryIds(idsToRemove: Set<string>): void {
  if (typeof window === 'undefined' || idsToRemove.size === 0) return;
  try {
    const raw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return;
    const next = parsed.filter((row, idx) => {
      const candidateId = String(row.id ?? row.uuid ?? row._id ?? idx);
      return !idsToRemove.has(candidateId);
    });
    window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Abaikan error storage
  }
}

function CatFace3D({
  className = '',
  idSuffix = 'hist',
}: {
  className?: string;
  idSuffix?: string;
}) {
  const coatGradId = `histCoat-${idSuffix}`;
  const innerEarId = `histEar-${idSuffix}`;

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

function HistoryIcon3D({ kind }: { kind: Exclude<HistoryCategory, 'all'> }) {
  if (kind === 'water') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className="h-6 w-6 drop-shadow-[0_2px_3px_rgba(2,132,199,0.3)]">
        <defs>
          <linearGradient id="histWater3d" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
        </defs>
        <path
          d="M18 5 C18 5 8.5 16.3 8.5 23.2 C8.5 28.5 12.7 32 18 32 C23.3 32 27.5 28.5 27.5 23.2 C27.5 16.3 18 5 18 5 Z"
          fill="url(#histWater3d)"
        />
        <ellipse cx="14.5" cy="21" rx="2.3" ry="4.4" transform="rotate(-18 14.5 21)" fill="#E0F2FE" opacity="0.85" />
      </svg>
    );
  }

  if (kind === 'medication') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className="h-6 w-6 drop-shadow-[0_2px_3px_rgba(225,29,72,0.3)]">
        <defs>
          <linearGradient id="histPillTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
          <linearGradient id="histPillBot" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FECDD3" />
          </linearGradient>
        </defs>
        <g transform="rotate(-38 18 18)">
          <rect x="6" y="12" width="12" height="12" rx="6" fill="url(#histPillTop)" />
          <rect x="18" y="12" width="12" height="12" rx="6" fill="url(#histPillBot)" stroke="#FDA4AF" strokeWidth="1" />
        </g>
      </svg>
    );
  }

  if (kind === 'urinary') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className="h-6 w-6 drop-shadow-[0_2px_3px_rgba(124,58,237,0.3)]">
        <defs>
          <linearGradient id="histUrine3d" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
        </defs>
        <path
          d="M18 5.5 C18 5.5 9.5 16.2 9.5 23 C9.5 28.2 13.3 31.5 18 31.5 C22.7 31.5 26.5 28.2 26.5 23 C26.5 16.2 18 5.5 18 5.5 Z"
          fill="url(#histUrine3d)"
        />
        <circle cx="15" cy="22.5" r="2.6" fill="#F5F3FF" opacity="0.8" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className="h-6 w-6 drop-shadow-[0_2px_3px_rgba(219,39,119,0.3)]">
      <defs>
        <linearGradient id="histFlower3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="60%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="10.5" r="5.5" fill="url(#histFlower3d)" />
      <circle cx="25.2" cy="15.8" r="5.5" fill="url(#histFlower3d)" />
      <circle cx="22.4" cy="24.5" r="5.5" fill="url(#histFlower3d)" />
      <circle cx="13.6" cy="24.5" r="5.5" fill="url(#histFlower3d)" />
      <circle cx="10.8" cy="15.8" r="5.5" fill="url(#histFlower3d)" />
      <circle cx="18" cy="18" r="4.6" fill="#FDE047" />
    </svg>
  );
}

function getBadgeStyle(kind: Exclude<HistoryCategory, 'all'>): string {
  if (kind === 'water') return 'bg-sky-50 ring-1 ring-sky-200/90 text-sky-800';
  if (kind === 'medication') return 'bg-rose-50 ring-1 ring-rose-200/90 text-rose-800';
  if (kind === 'urinary') return 'bg-violet-50 ring-1 ring-violet-200/90 text-violet-800';
  return 'bg-pink-50 ring-1 ring-pink-200/90 text-pink-800';
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<HistoryCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmClearFiltered, setConfirmClearFiltered] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const fetchHistory = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    const localRows = readLocalHistoryItems();

    try {
      const res = await fetch(`/api/history?t=${Date.now()}`, { cache: 'no-store' });
      let apiRows: HistoryItem[] = [];
      if (res.ok) {
        const data = await res.json();
        apiRows = normalizeHistoryRows(data);
      }

      const merged = new Map<string, HistoryItem>();
      for (const row of localRows) merged.set(row.id, row);
      for (const row of apiRows) merged.set(row.id, row);
      setItems(Array.from(merged.values()));
    } catch {
      setItems(localRows);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab === 'medication' || tab === 'water' || tab === 'urinary' || tab === 'womens') {
        setActiveFilter(tab);
      }
    }

    void fetchHistory(false);

    const onSync = () => void fetchHistory(true);
    window.addEventListener(HISTORY_SYNC_EVENT, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(HISTORY_SYNC_EVENT, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, [fetchHistory]);

  const counts = useMemo(() => {
    const map: Record<HistoryCategory, number> = {
      all: items.length,
      medication: 0,
      water: 0,
      urinary: 0,
      womens: 0,
    };
    for (const item of items) {
      map[item.category] += 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = activeFilter === 'all' || item.category === activeFilter;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.recordedAt.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, activeFilter, searchQuery]);

  const deleteSingleItem = async (item: HistoryItem) => {
    setDeletingId(item.id);
    try {
      const encodedId = encodeURIComponent(item.id);
      const endpoints = [
        `/api/history/${encodedId}`,
        `/api/history?id=${encodedId}&category=${encodeURIComponent(item.category)}`,
      ];

      let deletedOnServer = false;
      for (const url of endpoints) {
        try {
          const res = await fetch(url, { method: 'DELETE' });
          if (res.ok) {
            deletedOnServer = true;
            break;
          }
        } catch {
          // Coba endpoint berikutnya
        }
      }

      removeLocalHistoryIds(new Set([item.id]));
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteId(null);
      showToast(
        deletedOnServer
          ? 'Riwayat berhasil dihapus.'
          : 'Riwayat dihapus dari perangkat.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const deleteFilteredItems = async () => {
    const targets = [...filteredItems];
    if (targets.length === 0) return;

    setDeletingId('bulk');
    try {
      const targetIds = new Set(targets.map((t) => t.id));
      await Promise.allSettled(
        targets.map(async (item) => {
          const encodedId = encodeURIComponent(item.id);
          const res = await fetch(`/api/history/${encodedId}`, { method: 'DELETE' });
          if (!res.ok) {
            await fetch(
              `/api/history?id=${encodedId}&category=${encodeURIComponent(item.category)}`,
              { method: 'DELETE' }
            );
          }
        })
      );

      removeLocalHistoryIds(targetIds);
      setItems((prev) => prev.filter((row) => !targetIds.has(row.id)));
      setConfirmClearFiltered(false);
      showToast(`${targets.length} riwayat berhasil dihapus.`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={CUTE_FONT_STYLE} className="min-h-[calc(100dvh-74px)] space-y-3 px-4 pt-3.5 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFE6F0] text-[#8A2650] shadow-[0_3px_0_#E67AA6] transition active:translate-y-0.5"
          >
            <ArrowLeft size={17} strokeWidth={2.5} />
          </Link>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold leading-tight text-[#5C1D35]">Riwayat Kesehatan</h1>
              <CatFace3D idSuffix="header" className="h-5 w-8" />
            </div>
            <p className="text-[11px] font-medium text-[#8A2650]">
              Total {items.length} catatan tersimpan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchHistory(true)}
          aria-label="Segarkan riwayat"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFE6F0] text-[#8A2650] shadow-[0_3px_0_#E67AA6] transition active:translate-y-0.5"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {toastMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#E67AA6] bg-gradient-to-r from-[#FFF6FA] to-[#FFE2EE] px-3.5 py-2 text-xs font-bold text-[#6E1F3E] shadow-sm">
          <Sparkles size={14} className="shrink-0 text-[#C9487C]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#A64B70]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan atau tanggal..."
            className="w-full rounded-2xl border border-[#E67AA6] bg-white/95 py-2 pr-3 pl-8 text-xs font-medium text-[#4A152A] shadow-inner placeholder:text-[#B46B88] focus:border-[#C9487C] focus:outline-none"
          />
        </div>

        {filteredItems.length > 0 && !confirmClearFiltered && (
          <button
            type="button"
            onClick={() => setConfirmClearFiltered(true)}
            className="inline-flex shrink-0 items-center gap-1 rounded-2xl border border-rose-300 bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6] px-3 py-2 text-[11px] font-bold text-rose-700 shadow-[0_3px_0_#FDA4AF] transition active:translate-y-0.5"
          >
            <Trash2 size={13} />
            <span>Hapus ({filteredItems.length})</span>
          </button>
        )}

        {confirmClearFiltered && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={deletingId === 'bulk'}
              onClick={() => void deleteFilteredItems()}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-2 text-[11px] font-bold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
            >
              <Check size={13} />
              <span>Ya</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearFiltered(false)}
              className="inline-flex items-center rounded-xl border border-[#E67AA6] bg-white p-2 text-[#7C2C48]"
              aria-label="Batal hapus semua"
            >
              <X size={13} />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveFilter(tab.key);
                setConfirmClearFiltered(false);
              }}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-[0.97] ${
                active
                  ? 'bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#9E2F5B]'
                  : 'border border-[#E67AA6] bg-gradient-to-b from-[#FFF9FC] to-[#FFE6F0] text-[#7C2C48] shadow-[0_2px_0_#F2BED4] hover:bg-[#FFE4EF]'
              }`}
            >
              {tab.label} ({counts[tab.key]})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="h-20 animate-pulse rounded-2xl border border-[#F0B6CE] bg-white/75"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E67AA6] bg-gradient-to-b from-[#FFF8FB] to-[#FFE8F1] px-4 py-10 text-center">
          <CatFace3D idSuffix="empty" className="mb-2 h-10 w-16" />
          <p className="text-sm font-bold text-[#5C1D35]">Belum ada riwayat yang cocok</p>
          <p className="mt-1 text-xs font-medium text-[#8A2650]">
            Coba ganti filter kategori atau kata kunci pencarian.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const isConfirming = confirmDeleteId === item.id;
            const isBusy = deletingId === item.id;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF9FC] via-white to-[#FFE6F0] p-3 shadow-[0_4px_0_#F1BBD2,0_8px_16px_-10px_rgba(156,42,92,0.4)] transition hover:-translate-y-0.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_6px_-3px_rgba(15,23,42,0.2)] ${getBadgeStyle(item.category)}`}
                  >
                    <HistoryIcon3D kind={item.category} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-[#4A152A]">{item.title}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${getBadgeStyle(item.category)}`}
                      >
                        {item.categoryLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#7C2C48]/85">
                      Dicatat: {item.recordedAt}
                    </p>
                    {item.subtitle && (
                      <p className="mt-0.5 truncate text-[10px] font-medium text-[#9C4260]">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void deleteSingleItem(item)}
                        aria-label="Konfirmasi hapus riwayat"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-600 text-white shadow-[0_2px_0_#9F1239] transition active:translate-y-0.5 disabled:opacity-60"
                      >
                        <Check size={14} strokeWidth={2.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        aria-label="Batal hapus riwayat"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E67AA6] bg-white text-[#7C2C48]"
                      >
                        <X size={14} strokeWidth={2.6} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-gradient-to-b from-white to-[#FFE4E6] text-rose-600 shadow-[0_3px_0_#FECDD3] transition hover:border-rose-400 active:translate-y-0.5"
                    >
                      <Trash2 size={15} strokeWidth={2.4} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}