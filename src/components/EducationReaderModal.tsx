'use client';

import { useEffect, useState } from 'react';
import { X, BookOpen, ExternalLink, PlayCircle } from 'lucide-react';

export interface EducationArticle {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  content: string;
  image_url?: string | null;
  icon_type?: string | null;
  video_url?: string | null;
  video_label?: string | null;
  references?: string[] | null;
}

interface EducationReaderModalProps {
  article: EducationArticle | null;
  onClose: () => void;
}

function TopicIllustration({
  category,
  title,
  iconType,
}: {
  category: string;
  title: string;
  iconType?: string | null;
}) {
  const combined = `${category} ${title} ${iconType ?? ''}`.toLowerCase();

  if (
    combined.includes('antibiotik') ||
    combined.includes('farmakologi') ||
    combined.includes('obat') ||
    combined.includes('pill')
  ) {
    return (
      <div className="flex h-40 w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 via-pink-50 to-amber-50 p-4">
        <svg viewBox="0 0 180 100" className="h-24 w-44" aria-hidden="true">
          <ellipse cx="90" cy="50" rx="68" ry="38" fill="#ffffff" fillOpacity="0.85" />
          <g transform="rotate(-28 90 50)">
            <rect
              x="54"
              y="36"
              width="72"
              height="28"
              rx="14"
              fill="#ffe4e6"
              stroke="#be123c"
              strokeWidth="2.5"
            />
            <path d="M90 36 V64" stroke="#be123c" strokeWidth="2.5" />
            <path
              d="M91 37.5 H112 A12.5 12.5 0 0 1 112 62.5 H91 Z"
              fill="#fda4af"
            />
          </g>
        </svg>
        <span className="mt-1 text-[11px] font-semibold text-rose-900/80">
          Aturan Minum & Acuan Terapi
        </span>
      </div>
    );
  }

  if (
    combined.includes('isk') ||
    combined.includes('patofisiologi') ||
    combined.includes('urin') ||
    combined.includes('kidney') ||
    combined.includes('saluran kemih')
  ) {
    return (
      <div className="flex h-40 w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 via-pink-50 to-orange-50 p-4">
        <svg viewBox="0 0 180 100" className="h-24 w-44" aria-hidden="true">
          <ellipse cx="90" cy="50" rx="68" ry="38" fill="#ffffff" fillOpacity="0.85" />
          <path
            d="M62 25 C50 25, 44 35, 46 47 C48 57, 56 62, 64 59 C69 57, 70 50, 67 45 C65 41, 68 36, 71 33 C71 28, 67 25, 62 25 Z"
            fill="#fda4af"
            stroke="#be123c"
            strokeWidth="2.2"
          />
          <path
            d="M118 25 C130 25, 136 35, 134 47 C132 57, 124 62, 116 59 C111 57, 110 50, 113 45 C115 41, 112 36, 109 33 C109 28, 113 25, 118 25 Z"
            fill="#fda4af"
            stroke="#be123c"
            strokeWidth="2.2"
          />
          <path
            d="M66 58 C72 68, 82 70, 86 76 M114 58 C108 68, 98 70, 94 76"
            fill="none"
            stroke="#be123c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <ellipse
            cx="90"
            cy="82"
            rx="11"
            ry="8"
            fill="#fecdd3"
            stroke="#9f1239"
            strokeWidth="2.2"
          />
        </svg>
        <span className="mt-1 text-[11px] font-semibold text-rose-900/80">
          Ilustrasi Sistem Saluran Kemih & Kandung Kemih
        </span>
      </div>
    );
  }

  if (combined.includes('keputihan') || combined.includes('flower')) {
    return (
      <div className="flex h-40 w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-purple-100 via-pink-50 to-rose-50 p-4">
        <svg viewBox="0 0 180 100" className="h-24 w-44" aria-hidden="true">
          <ellipse cx="90" cy="50" rx="68" ry="38" fill="#ffffff" fillOpacity="0.85" />
          <path
            d="M90 24 C81 36, 74 44, 74 54 C74 64, 81 72, 90 72 C99 72, 106 64, 106 54 C106 44, 99 36, 90 24 Z"
            fill="#f5d0fe"
            stroke="#9d174d"
            strokeWidth="2.2"
          />
          <path
            d="M84 54 C84 58, 87 61, 90 61"
            fill="none"
            stroke="#9d174d"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
        <span className="mt-1 text-[11px] font-semibold text-rose-900/80">
          Pemantauan Kondisi & Kesehatan Kewanitaan
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-40 w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 via-rose-50 to-sky-50 p-4">
      <svg viewBox="0 0 180 100" className="h-24 w-44" aria-hidden="true">
        <ellipse cx="90" cy="50" rx="68" ry="38" fill="#ffffff" fillOpacity="0.85" />
        <path
          d="M90 76 C70 62, 60 51, 60 40 C60 32, 66 27, 73 27 C79 27, 84 31, 90 37 C96 31, 101 27, 107 27 C114 27, 120 32, 120 40 C120 51, 110 62, 90 76 Z"
          fill="#fbcfe8"
          stroke="#be123c"
          strokeWidth="2.2"
        />
        <path d="M90 42 V56 M83 49 H97" stroke="#be123c" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="mt-1 text-[11px] font-semibold text-rose-900/80">
        Kebiasaan Sehat & Pencegahan Harian
      </span>
    </div>
  );
}

export default function EducationReaderModal({
  article,
  onClose,
}: EducationReaderModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [article?.id, article?.image_url]);

  useEffect(() => {
    if (!article) return;

    document.body.dataset.educationModalOpen = 'true';
    window.dispatchEvent(new CustomEvent('education-modal-toggle', { detail: { open: true } }));

    return () => {
      delete document.body.dataset.educationModalOpen;
      window.dispatchEvent(new CustomEvent('education-modal-toggle', { detail: { open: false } }));
    };
  }, [article]);

  if (!article) return null;

  const paragraphs = (article.content ?? '')
    .split(/\n\n+|\r\n\r\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasCustomImage = Boolean(article.image_url?.trim()) && !imgError;
  const referenceList = (article.references ?? []).map((r) => r.trim()).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[400px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-rose-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-rose-50 px-5 pt-4 pb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold text-[#9C4260]">
            <BookOpen size={12} />
            {article.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup bacaan"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3.5 overflow-y-auto px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold leading-snug tracking-tight text-slate-900">
              {article.title}
            </h2>
            {article.subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {article.subtitle}
              </p>
            )}
          </div>

          {hasCustomImage ? (
            <div className="overflow-hidden rounded-2xl border border-rose-100 bg-rose-50/40">
              <img
                src={article.image_url!.trim()}
                alt={article.title}
                loading="lazy"
                onError={() => setImgError(true)}
                className="h-40 w-full object-cover object-center"
              />
            </div>
          ) : (
            <TopicIllustration
              category={article.category}
              title={article.title}
              iconType={article.icon_type}
            />
          )}

          <div className="space-y-3 rounded-2xl bg-slate-50/80 p-3.5 ring-1 ring-slate-100">
            {paragraphs.map((para, index) => (
              <p
                key={index}
                className="text-[13px] leading-[1.65] text-slate-700 whitespace-pre-line"
              >
                {para}
              </p>
            ))}
          </div>

          {article.video_url?.trim() && (
            <a
              href={article.video_url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs font-semibold text-[#9C4260] transition hover:bg-rose-100/80"
            >
              <span className="flex items-center gap-2">
                <PlayCircle size={16} className="shrink-0" />
                <span>{article.video_label?.trim() || 'Tonton Video Edukasi'}</span>
              </span>
              <ExternalLink size={14} className="shrink-0" />
            </a>
          )}

          {referenceList.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
              <p className="text-[11px] font-bold text-slate-800">Referensi</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-500">
                {referenceList.map((ref, idx) => (
                  <li key={idx}>{ref}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] leading-normal text-slate-400">
            Informasi bersifat edukatif umum dan bukan pengganti saran medis langsung.
          </p>
        </div>

        <div className="border-t border-rose-50 bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-[#B85D7A] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#a34d68] active:scale-[0.99]"
          >
            Tutup Bacaan
          </button>
        </div>
      </div>
    </div>
  );
}