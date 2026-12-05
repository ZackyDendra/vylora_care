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
} from 'lucide-react';
import EducationReaderModal, {
  type EducationArticle,
} from '@/components/EducationReaderModal';

const FALLBACK_ARTICLES: EducationArticle[] = [
  {
    id: '1',
    category: 'ISK',
    title: 'Mengenal ISK',
    subtitle: 'Apa itu ISK dan angka kejadiannya di Indonesia.',
    content:
      'Infeksi Saluran Kemih (ISK) terjadi ketika bakteri masuk ke saluran kemih dan berkembang biak di kandung kemih. Di Indonesia, angka kejadian ISK diperkirakan berada di kisaran 90–100 kasus per 100.000 penduduk per tahun (sekitar 180.000 kasus baru per tahun menurut rujukan Depkes RI), dan lebih sering terjadi pada wanita.\n\nGejala umum yang sering dirasakan meliputi nyeri atau perih saat buang air kecil, anyang-anyangan, sering buang air kecil dalam jumlah sedikit, serta urine tampak keruh atau berbau menyengat.',
    icon_type: 'kidney',
  },
  {
    id: '5',
    category: 'ISK',
    title: 'Penyebab ISK',
    subtitle: 'Faktor pemicu bakteri masuk dan berkembang biak di saluran kemih.',
    content:
      'Penyebab utama ISK adalah masuknya bakteri—paling sering Escherichia coli (E. coli) dari saluran cerna—ke saluran kemih melalui uretra.\n\nBeberapa faktor risiko dan pemicu lainnya meliputi:\n• Kebiasaan menahan buang air kecil terlalu lama dan kurang minum air putih.\n• Cara membersihkan area genital yang kurang tepat (misalnya dari belakang ke depan).\n• Pakaian dalam atau pembalut yang lembap, kurang menyerap keringat, atau terlalu ketat.\n• Aktivitas seksual, kehamilan, sumbatan/batu saluran kemih, atau penggunaan kateter urin.',
    icon_type: 'alert',
  },
  {
    id: '2',
    category: 'Pencegahan',
    title: 'Pencegahan',
    subtitle: 'Tips menjaga kesehatan saluran kemih sehari-hari.',
    content:
      'Perbanyak minum air putih sekitar 2000 ml per hari agar bakteri tidak mudah menempel di dinding saluran kemih, jangan menahan buang air kecil terlalu lama, dan biasakan membersihkan area kewanitaan dari arah depan ke belakang.\n\nGunakan pakaian dalam berbahan katun yang menyerap keringat dan segera ganti bila lembap.',
    icon_type: 'shield',
  },
  {
    id: '3',
    category: 'ISK',
    title: 'Penggunaan Antibiotik yang Tepat',
    subtitle: 'Ikuti aturan pakai antibiotik sesuai resep dokter.',
    content:
      'Gunakan antibiotik hanya sesuai anjuran serta resep dokter dan habiskan sesuai durasi yang ditentukan meskipun keluhan nyeri atau anyang-anyangan sudah mulai berkurang.\n\nMenghentikan antibiotik lebih awal berisiko membuat bakteri bertahan dan memicu kekambuhan.',
    icon_type: 'pill',
  },
  {
    id: '4',
    category: 'Keputihan',
    title: 'Memahami Keputihan Normal vs Tidak Normal',
    subtitle: 'Kenali ciri keputihan sehat dan tanda yang perlu diwaspadai.',
    content:
      'Keputihan normal umumnya bening atau putih susu, encer hingga agak kental sesuai fase siklus, dan tidak berbau menyengat.\n\nJika muncul bau tajam atau amis, perubahan warna mencolok (seperti kehijauan atau keabu-abuan), gatal, iritasi, atau nyeri panggul, sebaiknya periksakan ke tenaga medis.',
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
    <div className="p-5 space-y-4">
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

      {/* Modal Isi Artikel dengan Ilustrasi & Penjelasan Terstruktur */}
      <EducationReaderModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
      />
    </div>
  );
}