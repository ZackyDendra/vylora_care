'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  ShieldCheck,
  Pill,
  HeartPulse,
  Flower2,
  AlertCircle,
  ChevronRight,
  PlayCircle,
  ExternalLink,
  Stethoscope,
  Sparkles,
} from 'lucide-react';
import EducationReaderModal, {
  type EducationArticle,
} from '@/components/EducationReaderModal';

const ISK_PATHOPHYSIOLOGY_VIDEO = {
  title:
    'Apa Itu Infeksi Saluran Kemih (ISK)? Penyebab, Gejala, dan Cara Pencegahannya (Animasi 3D)',
  channel: 'Edu Cakra ID',
  embedUrl: 'https://www.youtube.com/embed/yigJX5__Nck',
  url: 'http://www.youtube.com/watch?v=yigJX5__Nck',
  highlights: [
    '01:07 — Anatomi saluran kemih dan alasan wanita lebih rentan',
    '02:06 — Rute ascending & bakteri E. coli uropatogenik',
    '06:51 — Gejala klinis ISK bawah & tanda bahaya ISK atas',
    '09:25 — Prinsip pengobatan & pencegahan harian',
  ],
};

const PHARMACOLOGY_REFERENCE = {
  disclaimer:
    'Acuan informasi edukatif — pemilihan obat, dosis, dan durasi terapi wajib mengikuti pemeriksaan serta resep/anjuran dokter.',
  antibiotics: [
    'Nitrofurantoin',
    'Trimetropim-sulfametoksazol (kotrimoksazol)',
    'Ciprofloxacin / golongan kuinolon',
    'Cefixime / sefalosporin, seftriakson, atau asam pipemidat (sesuai indikasi & kepekaan kuman)',
  ],
  symptomatic:
    'Analgetik atau obat pereda nyeri dapat dipertimbangkan sesuai anjuran dokter untuk membantu mengurangi rasa nyeri atau perih saat berkemih.',
  reference:
    'Video Edu Cakra ID (09:25); Video Yoneta Srangenge (20:05); Permenkes RI / E-Campus STIKES Ibnu Sina; Repository UNW.',
};

const NON_PHARMACOLOGY_REFERENCE = {
  steps: [
    'Cukupi minum air putih (umumnya minimal ±2 liter atau ±8 gelas/hari bila fungsi ginjal normal dan tidak ada pembatasan cairan dari dokter).',
    'Jangan biasakan menahan buang air kecil agar urin tidak menggenang di kandung kemih.',
    'Bersihkan area intim dari arah depan ke belakang setelah BAK/BAB, lalu gunakan pakaian dalam berbahan katun yang menyerap keringat dan segera ganti bila lembap.',
    'Cegah konstipasi, cukup istirahat, dan segera periksakan ke dokter bila keluhan membaik tidak sesuai harapan atau muncul demam tinggi dan nyeri pinggang.',
  ],
  reference:
    'Video Edu Cakra ID (04:30, 10:35); Video Yoneta Srangenge (09:45, 20:51); Permenkes RI; Oktavia et al. (2021).',
};

const FALLBACK_ARTICLES: EducationArticle[] = [
  {
    id: '1',
    category: 'ISK',
    title: 'Mengenal ISK',
    subtitle: 'Apa itu ISK, patofisiologi singkat, dan angka kejadiannya.',
    content:
      'Infeksi Saluran Kemih (ISK) terjadi ketika mikroorganisme patogen masuk dan berkembang biak di saluran kemih. Di Indonesia, angka kejadian ISK cukup tinggi (sekitar 90–100 kasus per 100.000 penduduk per tahun) dan lebih sering terjadi pada wanita karena uretra yang lebih pendek serta jarak muara uretra yang berdekatan dengan area anus.\n\nGejala umum ISK bawah meliputi nyeri atau perih saat buang air kecil (disuria), anyang-anyangan, sering berkemih dalam jumlah sedikit, dorongan berkemih mendadak, atau urin keruh/berbau. Bila muncul demam, menggigil, mual/muntah, atau nyeri pinggang, waspadai infeksi saluran kemih atas.\n\nReferensi: Video Edu Cakra ID (00:00, 01:07, 06:51); Video Yoneta Srangenge (01:06, 06:55, 10:15); Kemenkes RI; Alomedika.',
    icon_type: 'kidney',
  },
  {
    id: '5',
    category: 'ISK',
    title: 'Penyebab ISK',
    subtitle: 'Rute ascending bakteri dan faktor risiko pemicu ISK.',
    content:
      'Penyebab utama ISK adalah masuknya bakteri—paling sering Escherichia coli (E. coli) uropatogenik—melalui rute ascending dari area sekitar anus/perianal ke uretra hingga kandung kemih.\n\nFaktor risiko dan pemicu lainnya meliputi:\n• Kebiasaan menahan buang air kecil terlalu lama dan kurang minum air putih.\n• Cara membersihkan area genital yang kurang tepat (dari belakang ke depan).\n• Pakaian dalam atau pembalut yang lembap, kurang menyerap keringat, atau terlalu ketat.\n• Aktivitas seksual, kehamilan, sumbatan/batu saluran kemih, diabetes melitus, atau penggunaan kateter urin.\n\nReferensi: Video Edu Cakra ID (02:06, 04:30, 05:41); Video Yoneta Srangenge (02:15, 05:45, 06:26, 08:00); Alomedika; Halodoc.',
    icon_type: 'alert',
  },
  {
    id: '2',
    category: 'Pencegahan',
    title: 'Pencegahan',
    subtitle: 'Tips menjaga kesehatan saluran kemih sehari-hari.',
    content:
      'Perbanyak minum air putih sekitar 2000 ml per hari (bila tidak ada kontraindikasi medis) agar aliran urin membantu membilas bakteri, jangan menahan buang air kecil terlalu lama, dan biasakan membersihkan area kewanitaan dari arah depan ke belakang.\n\nGunakan pakaian dalam berbahan katun yang menyerap keringat dan segera ganti bila lembap.\n\nReferensi: Video Edu Cakra ID (10:35); Video Yoneta Srangenge (20:51); Permenkes RI; Oktavia et al. (2021).',
    icon_type: 'shield',
  },
  {
    id: '3',
    category: 'ISK',
    title: 'Penggunaan Antibiotik yang Tepat',
    subtitle: 'Ikuti aturan pakai antibiotik sesuai resep dokter.',
    content:
      'Gunakan antibiotik hanya sesuai anjuran serta resep dokter dan habiskan sesuai durasi yang ditentukan meskipun keluhan nyeri atau anyang-anyangan sudah mulai berkurang.\n\nMenghentikan antibiotik lebih awal berisiko membuat bakteri bertahan dan memicu resistensi atau kekambuhan.\n\nReferensi: Video Edu Cakra ID (09:25); Video Yoneta Srangenge (20:05); Dipro et al. (2015); Repository UNW.',
    icon_type: 'pill',
  },
  {
    id: '4',
    category: 'Keputihan',
    title: 'Memahami Keputihan Normal vs Tidak Normal',
    subtitle: 'Kenali ciri keputihan sehat dan tanda yang perlu diwaspadai.',
    content:
      'Keputihan normal umumnya bening atau putih susu, encer hingga agak kental sesuai fase siklus, dan tidak berbau menyengat.\n\nJika muncul bau tajam atau amis, perubahan warna mencolok (seperti kehijauan atau keabu-abuan), gatal, iritasi, atau nyeri panggul, sebaiknya periksakan ke tenaga medis.\n\nReferensi: Panduan Kesehatan Reproduksi & Edukasi Klinis Kebidanan/Kesehatan Wanita.',
    icon_type: 'flower',
  },
];

function getArticleStyle(iconType?: string | null, category?: string) {
  const cleanCat = (category ?? '').trim().toLowerCase();
  if (iconType === 'alert') {
    return { Icon: AlertCircle, bg: 'bg-amber-100 text-amber-600' };
  }
  if (iconType === 'flower' || cleanCat.includes('keputihan')) {
    return { Icon: Flower2, bg: 'bg-pink-100 text-[#B85D7A]' };
  }
  if (iconType === 'shield' || cleanCat.includes('pencegahan')) {
    return { Icon: ShieldCheck, bg: 'bg-teal-100 text-teal-600' };
  }
  if (iconType === 'pill') {
    return { Icon: Pill, bg: 'bg-blue-100 text-blue-500' };
  }
  return { Icon: HeartPulse, bg: 'bg-rose-100 text-rose-500' };
}

function ensureRequiredArticles(apiItems: EducationArticle[]): EducationArticle[] {
  const normalized = apiItems.map((item, idx) => ({
    ...item,
    id: String(item.id ?? idx + 1),
    category: (item.category ?? 'ISK').trim() || 'ISK',
    title: item.title ?? 'Materi Edukasi',
    subtitle: item.subtitle ?? '',
    content: item.content ?? '',
  }));

  const causesCard = FALLBACK_ARTICLES.find((a) => a.id === '5')!;
  const keputihanCard = FALLBACK_ARTICLES.find((a) => a.id === '4')!;

  const hasCausesCard = normalized.some((item) =>
    (item.title ?? '').toLowerCase().includes('penyebab isk')
  );
  if (!hasCausesCard) {
    const kenalIndex = normalized.findIndex((item) =>
      (item.title ?? '').toLowerCase().includes('mengenal isk')
    );
    if (kenalIndex >= 0) {
      normalized.splice(kenalIndex + 1, 0, causesCard);
    } else {
      normalized.unshift(causesCard);
    }
  }

  const hasKeputihanCard = normalized.some(
    (item) =>
      (item.category ?? '').trim().toLowerCase().includes('keputihan') ||
      (item.title ?? '').toLowerCase().includes('keputihan')
  );
  if (!hasKeputihanCard) {
    normalized.push(keputihanCard);
  }

  return normalized;
}

export default function HealthEducationPage() {
  const [articles, setArticles] = useState<EducationArticle[]>(FALLBACK_ARTICLES);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [activeArticle, setActiveArticle] = useState<EducationArticle | null>(null);

  const categories = ['Semua', 'ISK', 'Keputihan', 'Pencegahan'];

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    fetch('/api/education', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data) && data.length > 0) {
          setArticles(ensureRequiredArticles(data));
        }
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(timeoutId);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const filtered =
    selectedCategory === 'Semua'
      ? articles
      : articles.filter((a) => {
          const cat = (a.category ?? '').trim().toLowerCase();
          const target = selectedCategory.trim().toLowerCase();
          if (target === 'keputihan') {
            return (
              cat.includes('keputihan') ||
              (a.title ?? '').toLowerCase().includes('keputihan')
            );
          }
          return cat === target || cat.includes(target);
        });

  return (
    <div className="p-5 pb-24 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft size={18} />
        </Link>
        <BookOpen size={20} className="text-indigo-500" />
        <h1 className="text-base font-bold text-slate-800">Edukasi Kesehatan</h1>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-[#B85D7A] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-gray-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Status Loading */}
      {loading && (
        <p className="text-xs text-gray-400">Memuat materi edukasi...</p>
      )}

      {/* Article List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white/95 rounded-2xl p-5 text-center text-xs text-gray-500 border border-pink-50">
            Belum ada materi untuk kategori {selectedCategory}.
          </div>
        ) : (
          filtered.map((item) => {
            const { Icon, bg } = getArticleStyle(item.icon_type, item.category);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveArticle(item)}
                className="w-full text-left bg-white/95 rounded-2xl p-4 shadow-sm border border-pink-50 flex items-center justify-between gap-3 hover:border-pink-200 active:scale-[0.99] transition"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${bg}`}
                >
                  <Icon size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-pink-50 text-[#9C4260] mb-1">
                    {item.category}
                  </span>
                  <h2 className="text-sm font-bold text-slate-800 truncate">
                    {item.title}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                    {item.subtitle}
                  </p>
                </div>
                <ChevronRight size={18} className="text-gray-400 shrink-0" />
              </button>
            );
          })
        )}
      </div>

      {/* Video Patofisiologi ISK (Putar Langsung di Aplikasi) */}
      <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-pink-50 space-y-2.5">
        <div className="flex items-center gap-2">
          <PlayCircle size={18} className="text-[#B85D7A] shrink-0" />
          <h2 className="text-sm font-bold text-slate-800">
            Video Patofisiologi ISK
          </h2>
        </div>
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
          <iframe
            src={ISK_PATHOPHYSIOLOGY_VIDEO.embedUrl}
            title={ISK_PATHOPHYSIOLOGY_VIDEO.title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <p className="text-xs font-semibold text-slate-700 leading-snug">
          {ISK_PATHOPHYSIOLOGY_VIDEO.title}
        </p>
        <p className="text-[11px] text-gray-500">
          Channel: {ISK_PATHOPHYSIOLOGY_VIDEO.channel}
        </p>
        <ul className="space-y-1 text-[11px] text-gray-600 list-disc pl-4">
          {ISK_PATHOPHYSIOLOGY_VIDEO.highlights.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <a
          href={ISK_PATHOPHYSIOLOGY_VIDEO.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 px-3 py-1.5 text-[11px] font-semibold text-[#9C4260] hover:bg-pink-100 transition"
        >
          <span>Buka di YouTube</span>
          <ExternalLink size={13} />
        </a>
      </div>

      {/* Acuan Terapi Farmakologi (Obat) */}
      <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-pink-50 space-y-2.5">
        <div className="flex items-center gap-2">
          <Stethoscope size={18} className="text-blue-600 shrink-0" />
          <h2 className="text-sm font-bold text-slate-800">
            Acuan Terapi Farmakologi (Obat)
          </h2>
        </div>
        <p className="rounded-xl bg-amber-50 p-2.5 text-[11px] text-amber-900 leading-relaxed">
          {PHARMACOLOGY_REFERENCE.disclaimer}
        </p>
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-700">
            Contoh Golongan / Obat Antibiotik Acuan:
          </p>
          <ul className="space-y-1 text-xs text-gray-600 list-disc pl-4">
            {PHARMACOLOGY_REFERENCE.antibiotics.map((drug) => (
              <li key={drug}>{drug}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-700">
            Terapi Simtomatik / Pereda Nyeri:
          </p>
          <p className="text-xs text-gray-600 leading-relaxed">
            {PHARMACOLOGY_REFERENCE.symptomatic}
          </p>
        </div>
        <p className="border-t border-gray-100 pt-2 text-[11px] text-gray-500">
          <span className="font-semibold text-slate-700">Referensi:</span>{' '}
          {PHARMACOLOGY_REFERENCE.reference}
        </p>
      </div>

      {/* Terapi Non-Farmakologi */}
      <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-pink-50 space-y-2.5">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-teal-600 shrink-0" />
          <h2 className="text-sm font-bold text-slate-800">
            Terapi Non-Farmakologi
          </h2>
        </div>
        <ul className="space-y-1.5 text-xs text-gray-600 list-disc pl-4 leading-relaxed">
          {NON_PHARMACOLOGY_REFERENCE.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
        <p className="border-t border-gray-100 pt-2 text-[11px] text-gray-500">
          <span className="font-semibold text-slate-700">Referensi:</span>{' '}
          {NON_PHARMACOLOGY_REFERENCE.reference}
        </p>
      </div>

      {/* Modal Isi Artikel dengan Ilustrasi & Penjelasan Terstruktur */}
      <EducationReaderModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
      />
    </div>
  );
}