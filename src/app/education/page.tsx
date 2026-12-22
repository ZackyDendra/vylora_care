'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronRight,
  X,
  PlayCircle,
  ExternalLink,
  ShieldCheck,
  Pill,
  Sparkles,
} from 'lucide-react';
import {
  iskVideo,
  iskEducationItems,
  pharmacologyTherapy,
  nonPharmacologyTherapy,
  type EducationItem,
} from '@/data/iskEducation'; // sesuaikan path jika file ada di src/lib/iskEducation atau sejajar

type Category = 'Semua' | 'ISK' | 'Keputihan' | 'Terapi';
type EduIconKey = 'book' | 'heart' | 'alert' | 'shield' | 'pill' | 'flower' | 'video';

interface EduCardData {
  id: string;
  category: Exclude<Category, 'Semua'>;
  title: string;
  summary: string;
  icon: EduIconKey;
  badgeClass: string;
  reference?: string;
  points: string[];
  includeVideo?: boolean;
  therapyData?: {
    disclaimer: string;
    antibiotics: string[];
    symptomatic: string;
    nonPharma: string[];
  };
}

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const CATEGORIES: Category[] = ['Semua', 'ISK', 'Keputihan', 'Terapi'];

function getYouTubeEmbedUrl(url: string): string | null {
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
    }
    return null;
  } catch {
    return null;
  }
}

function mapIskIcon(id: string): EduIconKey {
  if (id === 'patofisiologi') return 'heart';
  if (id === 'gejala') return 'alert';
  return 'shield';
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

  if (kind === 'video') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`${sizeClass} drop-shadow-[0_2px_3px_rgba(220,38,38,0.35)]`}>
        <defs>
          <linearGradient id="eduVid3d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="55%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>
        <rect x="5" y="8" width="26" height="20" rx="6" fill="url(#eduVid3d)" />
        <path d="M15.5 13.5 L23.5 18 L15.5 22.5 Z" fill="#FFFFFF" />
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
          <rect x="18" y="12" width="12" height="12" rx="6" fill="url(#eduPillBot)" stroke="#7DD3FC" strokeWidth="1" />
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
  const [activeCard, setActiveCard] = useState<EduCardData | null>(null);

  const embedUrl = getYouTubeEmbedUrl(iskVideo.url);

  const cards = useMemo<EduCardData[]>(() => {
    const videoCard: EduCardData = {
      id: 'video-isk-3d',
      category: 'ISK',
      title: 'Video Animasi 3D ISK',
      summary: `${iskVideo.channel} — ${iskVideo.title}`,
      icon: 'video',
      badgeClass: 'bg-red-50 ring-1 ring-red-200/90',
      reference: `Channel: ${iskVideo.channel}`,
      points: iskVideo.highlights,
      includeVideo: true,
    };

    const iskCards: EduCardData[] = iskEducationItems.map((item: EducationItem) => ({
      id: item.id,
      category: 'ISK',
      title: item.title,
      summary: item.summary,
      icon: mapIskIcon(item.id),
      badgeClass:
        item.id === 'patofisiologi'
          ? 'bg-rose-50 ring-1 ring-rose-200/90'
          : item.id === 'gejala'
            ? 'bg-amber-50 ring-1 ring-amber-200/90'
            : 'bg-emerald-50 ring-1 ring-emerald-200/90',
      reference: item.reference,
      points: [item.summary],
    }));

    const therapyCard: EduCardData = {
      id: 'terapi-isk',
      category: 'Terapi',
      title: 'Terapi Obat & Harian',
      summary: pharmacologyTherapy.disclaimer,
      icon: 'pill',
      badgeClass: 'bg-sky-50 ring-1 ring-sky-200/90',
      reference: 'Acuan edukatif — wajib ikuti resep & anjuran dokter.',
      points: nonPharmacologyTherapy,
      therapyData: {
        disclaimer: pharmacologyTherapy.disclaimer,
        antibiotics: pharmacologyTherapy.antibiotics,
        symptomatic: pharmacologyTherapy.symptomatic,
        nonPharma: nonPharmacologyTherapy,
      },
    };

    const keputihanCard: EduCardData = {
      id: 'keputihan-edukasi',
      category: 'Keputihan',
      title: 'Keputihan Normal vs Tidak Normal',
      summary:
        'Kenali ciri keputihan sehat (bening/putih susu, tidak berbau menyengat) dan tanda yang perlu diperiksa dokter.',
      icon: 'flower',
      badgeClass: 'bg-pink-50 ring-1 ring-pink-200/90',
      reference: 'Panduan Kesehatan Reproduksi & Edukasi Klinis Wanita.',
      points: [
        'Keputihan normal umumnya bening atau putih susu, tidak berbau menyengat, dan tidak gatal.',
        'Waspadai bau amis/menyengat, warna kehijauan/keabu-abuan, gatal hebat, atau nyeri panggul.',
        'Hindari cairan pembersih berparfum yang dapat mengganggu flora alami area intim.',
      ],
    };

    return [videoCard, ...iskCards, therapyCard, keputihanCard];
  }, []);

  const filteredCards = useMemo(() => {
    if (selectedCategory === 'Semua') return cards;
    return cards.filter((item) => item.category === selectedCategory);
  }, [cards, selectedCategory]);

  return (
    <div style={CUTE_FONT_STYLE} className="min-h-[calc(100dvh-74px)] space-y-3.5 px-4 pt-3.5 pb-24">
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
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-b from-[#DBEAFE] to-[#BFDBFE] shadow-2xs ring-1 ring-blue-200/90">
            <EduIcon3D kind="book" sizeClass="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-[#5C1D35]">Edukasi Kesehatan</h1>
            <p className="text-[11px] font-medium text-[#8A2650]">Video 3D, ISK, Terapi & Keputihan</p>
          </div>
        </div>
        <CatFace3D idSuffix="header" className="h-7 w-11" />
      </div>

      {/* Embed Video YouTube Langsung di Halaman */}
      <section className="rounded-2xl border border-[#E67AA6] bg-gradient-to-br from-[#FFF8FB] via-white to-[#FFE4EF] p-3 shadow-[0_6px_14px_-8px_rgba(156,42,92,0.45)]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <EduIcon3D kind="video" sizeClass="h-6 w-6" />
            <div>
              <h2 className="text-xs font-bold leading-tight text-[#4A152A]">{iskVideo.title}</h2>
              <p className="text-[10px] font-semibold text-[#8A2650]">{iskVideo.channel}</p>
            </div>
          </div>
          <a
            href={iskVideo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#F9C6DC] px-2 py-1 text-[10px] font-bold text-[#7C2C48] hover:bg-[#F4B0CE]"
          >
            <span>YouTube</span>
            <ExternalLink size={11} />
          </a>
        </div>

        {embedUrl && (
          <div className="overflow-hidden rounded-xl border border-[#F2BED4] bg-black">
            <iframe
              src={embedUrl}
              title={iskVideo.title}
              className="aspect-video w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </section>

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
        {filteredCards.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveCard(item)}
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
                {item.includeVideo && <PlayCircle size={13} />}
                Buka
              </span>
              <ChevronRight size={14} strokeWidth={2.6} className="transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>

      {/* Modal Detail */}
      {activeCard && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B0D20]/45 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={() => setActiveCard(null)}
        >
          <div
            className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-[#E67AA6] bg-gradient-to-b from-[#FFF9FB] to-[#FFE8F1] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${activeCard.badgeClass}`}
                >
                  <EduIcon3D kind={activeCard.icon} sizeClass="h-8 w-8" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F9C6DC] px-2.5 py-0.5 text-[10px] font-bold text-[#7C2C48]">
                    <Sparkles size={11} />
                    {activeCard.category}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#4A152A]">{activeCard.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Tutup"
                className="rounded-xl border border-[#E67AA6] bg-white p-1.5 text-[#7C2C48] transition hover:bg-[#FFE4EF]"
              >
                <X size={16} />
              </button>
            </div>

            {activeCard.includeVideo && embedUrl && (
              <div className="mt-3 space-y-2">
                <div className="overflow-hidden rounded-2xl border border-[#E67AA6] bg-black">
                  <iframe
                    src={embedUrl}
                    title={iskVideo.title}
                    className="aspect-video w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <a
                  href={iskVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#B83B6D] underline"
                >
                  <span>Tonton langsung di YouTube</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            )}

            {activeCard.therapyData ? (
              <div className="mt-3 space-y-3 text-xs">
                <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-3 font-medium text-amber-950">
                  {activeCard.therapyData.disclaimer}
                </div>

                <div className="rounded-2xl border border-[#F2BED4] bg-white/95 p-3">
                  <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#5C1D35]">
                    <Pill size={14} className="text-sky-600" />
                    Antibiotik (sesuai resep dokter)
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[#4A152A]">
                    {activeCard.therapyData.antibiotics.map((ab) => (
                      <li key={ab}>{ab}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#F2BED4] bg-white/95 p-3">
                  <p className="mb-1 font-bold text-[#5C1D35]">Terapi Simptomatik</p>
                  <p className="text-[#4A152A]">{activeCard.therapyData.symptomatic}</p>
                </div>

                <div className="rounded-2xl border border-[#F2BED4] bg-white/95 p-3">
                  <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#5C1D35]">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    Non-Farmakologi & Perawatan Harian
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[#4A152A]">
                    {activeCard.therapyData.nonPharma.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {activeCard.points.map((point, idx) => (
                  <li
                    key={idx}
                    className="rounded-2xl border border-[#F2BED4] bg-white/90 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#4A152A]"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            )}

            {activeCard.reference && (
              <p className="mt-3 rounded-xl bg-[#F9C6DC]/45 px-3 py-2 text-[11px] font-medium text-[#7C2C48]">
                <span className="font-bold">Referensi:</span> {activeCard.reference}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}