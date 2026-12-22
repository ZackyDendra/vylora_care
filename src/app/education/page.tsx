'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, X, Sparkles, PlayCircle } from 'lucide-react';

type Category = 'Semua' | 'ISK' | 'Keputihan' | 'Pencegahan';
type EduIconKey = 'book' | 'heart' | 'alert' | 'shield' | 'pill' | 'flower';

interface EducationArticle {
  id: string;
  category: Exclude<Category, 'Semua'>;
  title: string;
  summary: string;
  icon: EduIconKey;
  badgeClass: string;
  points: string[];
  youtubeUrl?: string;
}

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const CATEGORIES: Category[] = ['Semua', 'ISK', 'Keputihan', 'Pencegahan'];

const ARTICLES: EducationArticle[] = [
  {
    id: 'mengenal-isk',
    category: 'ISK',
    title: 'Mengenal ISK',
    summary: 'Apa itu ISK? Kenali penyebab dan gejalanya lebih dalam.',
    icon: 'heart',
    badgeClass: 'bg-rose-50 ring-1 ring-rose-200/90',
    points: [
      'Infeksi Saluran Kemih (ISK) terjadi ketika bakteri masuk ke kandung kemih atau saluran kemih.',
      'Gejala umum meliputi anyang-anyangan, rasa perih saat buang air kecil, atau urine keruh.',
      'Segera periksa ke tenaga kesehatan bila disertai demam, nyeri pinggang, atau mual.',
    ],
  },
  {
    id: 'penyebab-isk',
    category: 'ISK',
    title: 'Penyebab ISK',
    summary: 'Faktor pemicu bakteri masuk dan berkembang biak di saluran kemih.',
    icon: 'alert',
    badgeClass: 'bg-amber-50 ring-1 ring-amber-200/90',
    points: [
      'Kebiasaan menahan buang air kecil terlalu lama.',
      'Kurang minum air putih sehingga aliran urine kurang optimal.',
      'Arah cebok dari belakang ke depan yang memindahkan bakteri ke area uretra.',
    ],
  },
  {
    id: 'pencegahan',
    category: 'Pencegahan',
    title: 'Pencegahan',
    summary: 'Tips menjaga kesehatan saluran kemih sehari-hari.',
    icon: 'shield',
    badgeClass: 'bg-emerald-50 ring-1 ring-emerald-200/90',
    points: [
      'Penuhi kebutuhan cairan harian (umumnya sekitar 1.500–2.000 ml sesuai anjuran).',
      'Biasakan buang air kecil setelah aktivitas fisik atau sebelum tidur.',
      'Gunakan pakaian dalam berbahan katun yang menyerap keringat dan keringkan area intim.',
    ],
  },
  {
    id: 'antibiotik-tepat',
    category: 'ISK',
    title: 'Antibiotik Tepat',
    summary: 'Ikuti aturan pakai antibiotik sesuai resep dokter.',
    icon: 'pill',
    badgeClass: 'bg-sky-50 ring-1 ring-sky-200/90',
    points: [
      'Antibiotik hanya digunakan berdasarkan diagnosis dan resep dokter.',
      'Habiskan sesuai durasi yang dianjurkan agar risiko resistensi bakteri tidak muncul.',
      'Jangan berbagi sisa obat dengan orang lain meski gejalanya terlihat mirip.',
    ],
  },
  {
    id: 'mengenal-keputihan',
    category: 'Keputihan',
    title: 'Mengenal Keputihan',
    summary: 'Bedakan keputihan normal dan tanda yang perlu diwaspadai.',
    icon: 'flower',
    badgeClass: 'bg-pink-50 ring-1 ring-pink-200/90',
    points: [
      'Keputihan normal cenderung bening atau keputih-putihan, tidak berbau menyengat, dan tidak gatal.',
      'Perubahan warna mencolok, bau amis/menyengat, gatal hebat, atau nyeri perlu diperiksa dokter.',
      'Hindari penggunaan cairan pembersih berparfum yang bisa mengganggu flora alami.',
    ],
  },
];

function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) return url;
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const shortsMatch = parsed.pathname.match(/\/shorts\/([^/?]+)/);
      if (shortsMatch?.[1]) return `https://www.youtube.com/embed/${shortsMatch[1]}`;
    }
    return null;
  } catch {
    return null;
  }
}

function CatFace3D({
  className = '',
  idSuffix = 'edu',
}: {
  className?: string;
  idSuffix?: string;
}) {
  const coatGradId = `eduCoat-${idSuffix}`;
  const innerEarId = `eduEar-${idSuffix}`;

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

function EduIcon3D({ kind, sizeClass = 'h-7 w-7' }: { kind: EduIconKey; sizeClass?: string }) {
  if (kind === 'book') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(37,99,235,0.3)]`}>
        <defs>
          <linearGradient id="eduBook3d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <path
          d="M18 10.5 C14.5 7.8 10.5 7.4 6.5 8.2 V26.5 C10.5 25.7 14.5 26.2 18 29 C21.5 26.2 25.5 25.7 29.5 26.5 V8.2 C25.5 7.4 21.5 7.8 18 10.5 Z"
          fill="url(#eduBook3d)"
        />
        <path d="M18 10.5 V29" stroke="#DBEAFE" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'heart') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(225,29,72,0.32)]`}>
        <defs>
          <linearGradient id="eduHeart3d" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="55%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
        </defs>
        <path
          d="M18 30.5 C18 30.5 6 22.8 6 13.8 C6 9.8 9.2 6.8 13 6.8 C15.4 6.8 17.1 8 18 9.6 C18.9 8 20.6 6.8 23 6.8 C26.8 6.8 30 9.8 30 13.8 C30 22.8 18 30.5 18 30.5 Z"
          fill="url(#eduHeart3d)"
        />
        <ellipse cx="13" cy="12.5" rx="2.3" ry="1.3" transform="rotate(-25 13 12.5)" fill="#FFE4E6" opacity="0.85" />
      </svg>
    );
  }

  if (kind === 'alert') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(217,119,6,0.32)]`}>
        <defs>
          <linearGradient id="eduAlert3d" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="60%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <circle cx="18" cy="18" r="12" fill="url(#eduAlert3d)" />
        <rect x="16.6" y="11" width="2.8" height="9.5" rx="1.4" fill="#FFFBEB" />
        <circle cx="18" cy="24.2" r="1.7" fill="#FFFBEB" />
      </svg>
    );
  }

  if (kind === 'shield') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(5,150,105,0.32)]`}>
        <defs>
          <linearGradient id="eduShield3d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="60%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <path
          d="M18 5 L28 9.2 V17.5 C28 24.4 23.6 29.4 18 31.5 C12.4 29.4 8 24.4 8 17.5 V9.2 L18 5 Z"
          fill="url(#eduShield3d)"
        />
        <path
          d="M13.5 18.2 L16.8 21.5 L23 14.8"
          fill="none"
          stroke="#ECFDF5"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'pill') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(2,132,199,0.32)]`}>
        <defs>
          <linearGradient id="eduPillTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="eduPillBot" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <g transform="rotate(-38 18 18)">
          <rect x="6" y="12" width="12" height="12" rx="6" fill="url(#eduPillTop)" />
          <rect
            x="18"
            y="12"
            width="12"
            height="12"
            rx="6"
            fill="url(#eduPillBot)"
            stroke="#7DD3FC"
            strokeWidth="1"
          />
          <path d="M10.5 15.2 h4" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(219,39,119,0.32)]`}>
      <defs>
        <linearGradient id="eduFlower3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="60%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="10.5" r="5.5" fill="url(#eduFlower3d)" />
      <circle cx="25.2" cy="15.8" r="5.5" fill="url(#eduFlower3d)" />
      <circle cx="22.4" cy="24.5" r="5.5" fill="url(#eduFlower3d)" />
      <circle cx="13.6" cy="24.5" r="5.5" fill="url(#eduFlower3d)" />
      <circle cx="10.8" cy="15.8" r="5.5" fill="url(#eduFlower3d)" />
      <circle cx="18" cy="18" r="4.6" fill="#FDE047" />
    </svg>
  );
}

export default function EducationPage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('Semua');
  const [activeArticle, setActiveArticle] = useState<EducationArticle | null>(null);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'Semua') return ARTICLES;
    return ARTICLES.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const activeEmbedUrl = getYouTubeEmbedUrl(activeArticle?.youtubeUrl);

  return (
    <div style={CUTE_FONT_STYLE} className="min-h-[calc(100dvh-74px)] px-4 pt-3.5 pb-24 space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E67AA6] bg-white/90 text-[#8A2650] shadow-2xs transition hover:bg-[#FFF0F6] active:scale-[0.97]"
          >
            <ArrowLeft size={17} strokeWidth={2.5} />
          </Link>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-b from-[#DBEAFE] to-[#BFDBFE] ring-1 ring-blue-200/90 shadow-2xs">
            <EduIcon3D kind="book" sizeClass="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-[#5C1D35]">Edukasi Kesehatan</h1>
            <p className="text-[11px] font-medium text-[#8A2650]">Panduan 3D singkat & mudah</p>
          </div>
        </div>
        <CatFace3D idSuffix="header" className="h-7 w-11" />
      </div>

      {/* Filter Kategori 3D */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.97] ${
                isActive
                  ? 'bg-gradient-to-b from-[#E86D9E] to-[#C9487C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_10px_-3px_rgba(156,42,92,0.45)]'
                  : 'border border-[#E67AA6] bg-gradient-to-b from-[#FFF8FB] to-[#FFE6F0] text-[#7C2C48] shadow-2xs hover:bg-[#FFE4EF]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grid 2 Kolom Full 3D */}
      <div className="grid grid-cols-2 gap-3">
        {filteredArticles.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveArticle(item)}
            className="group flex flex-col justify-between rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF8FB] via-white to-[#FFE4EF] p-3.5 text-left shadow-[0_6px_14px_-8px_rgba(156,42,92,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] transition hover:-translate-y-0.5 hover:border-[#C9487C] active:scale-[0.98]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_8px_-4px_rgba(15,23,42,0.2)] transition-transform duration-200 group-hover:scale-105 ${item.badgeClass}`}
                >
                  <EduIcon3D kind={item.icon} sizeClass="h-7 w-7" />
                </div>
                <span className="rounded-full bg-[#F9C6DC]/80 px-2 py-0.5 text-[10px] font-bold text-[#8A2650]">
                  {item.category}
                </span>
              </div>

              <div>
                <h2 className="text-xs font-bold leading-snug text-[#4A152A]">{item.title}</h2>
                <p className="mt-1 line-clamp-3 text-[11px] font-medium leading-relaxed text-[#7C2C48]/85">
                  {item.summary}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#F4C2D7]/70 pt-2 text-[11px] font-bold text-[#B83B6D]">
              <span className="inline-flex items-center gap-1">
                {item.youtubeUrl && <PlayCircle size={13} />}
                Baca
              </span>
              <ChevronRight size={14} strokeWidth={2.6} className="transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>

      {/* Modal Detail Artikel + Video YouTube */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B0D20]/45 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-[#E67AA6] bg-gradient-to-b from-[#FFF9FB] to-[#FFE8F1] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${activeArticle.badgeClass}`}
                >
                  <EduIcon3D kind={activeArticle.icon} sizeClass="h-8 w-8" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F9C6DC] px-2.5 py-0.5 text-[10px] font-bold text-[#7C2C48]">
                    <Sparkles size={11} />
                    {activeArticle.category}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#4A152A]">{activeArticle.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Tutup artikel"
                className="rounded-xl border border-[#E67AA6] bg-white p-1.5 text-[#7C2C48] transition hover:bg-[#FFE4EF]"
              >
                <X size={16} />
              </button>
            </div>

            {activeEmbedUrl && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-[#E67AA6] bg-black shadow-sm">
                <iframe
                  src={activeEmbedUrl}
                  title={`Video ${activeArticle.title}`}
                  className="aspect-video w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <p className="mt-3 text-xs font-medium leading-relaxed text-[#7C2C48]">
              {activeArticle.summary}
            </p>

            <ul className="mt-3 space-y-2">
              {activeArticle.points.map((point, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl border border-[#F2BED4] bg-white/90 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#4A152A]"
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}