import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const MENGENAL_ISK_CONTENT = `Infeksi Saluran Kemih (ISK) terjadi ketika bakteri masuk ke saluran kemih dan berkembang biak di saluran kemih (uretra, kandung kemih, ureter, hingga ginjal). Di Indonesia, angka kejadian ISK diperkirakan berada di kisaran 90–100 kasus per 100.000 penduduk per tahun (sekitar 180.000 kasus baru per tahun menurut rujukan Depkes RI), dan lebih sering terjadi pada wanita.

Gejala ISK:
- Nyeri, perih, atau panas saat buang air kecil (anyang-anyangan).
- Sering buang air kecil dalam jumlah sedikit dan terasa tidak tuntas.
- Urine tampak keruh, berbau menyengat, atau kemerahan.
- Nyeri di perut bagian bawah; bila disertai demam, menggigil, mual, atau nyeri pinggang, segera periksakan ke dokter.

Mengenali tanda sejak awal membantu penanganan lebih cepat sehingga infeksi tidak menyebar ke saluran kemih atas.`;

const PENYEBAB_ISK_ARTICLE: Record<string, unknown> = {
  id: '5',
  category: 'ISK',
  title: 'Penyebab ISK',
  subtitle: 'Faktor pemicu bakteri masuk dan berkembang biak di saluran kemih.',
  content: `Penyebab utama ISK adalah masuknya bakteri—paling sering Escherichia coli (E. coli) dari saluran cerna—ke saluran kemih melalui uretra.

- Kebiasaan menahan buang air kecil terlalu lama dan kurang minum air putih.
- Cara membersihkan area genital yang kurang tepat (misalnya dari belakang ke depan).
- Pakaian dalam atau pembalut yang lembap, kurang menyerap keringat, atau terlalu ketat.
- Aktivitas seksual, kehamilan, sumbatan/batu saluran kemih, atau penggunaan kateter urin.`,
  icon_type: 'alert',
};

const KEPUTIHAN_ARTICLE: Record<string, unknown> = {
  id: '4',
  category: 'Keputihan',
  title: 'Memahami Keputihan Normal vs Tidak Normal',
  subtitle: 'Kenali ciri keputihan sehat dan tanda yang perlu diwaspadai.',
  content:
    'Keputihan normal umumnya bening atau putih susu, encer hingga agak kental sesuai fase siklus, dan tidak berbau menyengat.\n\nJika muncul bau tajam atau amis, perubahan warna mencolok (seperti kehijauan atau keabu-abuan), gatal, iritasi, atau nyeri panggul, sebaiknya periksakan ke tenaga medis.',
  icon_type: 'flower',
};

const FALLBACK_API_ARTICLES: Array<Record<string, unknown>> = [
  {
    id: '1',
    category: 'ISK',
    title: 'Mengenal ISK',
    subtitle: 'Apa itu ISK dan angka kejadiannya di Indonesia.',
    content: MENGENAL_ISK_CONTENT,
    icon_type: 'kidney',
  },
  PENYEBAB_ISK_ARTICLE,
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
  KEPUTIHAN_ARTICLE,
];

function formatArticles(
  rawItems: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  const normalized: Array<Record<string, unknown>> = rawItems.map((item) => {
    const cleanCategory = String(item.category ?? '').trim();
    const titleLower = String(item.title ?? '').toLowerCase();

    if (titleLower.includes('mengenal isk')) {
      return {
        ...item,
        category: cleanCategory || 'ISK',
        content: MENGENAL_ISK_CONTENT,
      };
    }

    if (
      cleanCategory.toLowerCase().includes('keputihan') ||
      titleLower.includes('keputihan')
    ) {
      return {
        ...item,
        category: 'Keputihan',
        icon_type: item.icon_type ?? 'flower',
      };
    }

    return {
      ...item,
      category: cleanCategory || 'ISK',
    };
  });

  const hasCauses = normalized.some((item) =>
    String(item.title ?? '')
      .toLowerCase()
      .includes('penyebab isk')
  );

  if (!hasCauses) {
    const kenalIndex = normalized.findIndex((item) =>
      String(item.title ?? '')
        .toLowerCase()
        .includes('mengenal isk')
    );
    if (kenalIndex >= 0) {
      normalized.splice(kenalIndex + 1, 0, PENYEBAB_ISK_ARTICLE);
    } else {
      normalized.unshift(PENYEBAB_ISK_ARTICLE);
    }
  }

  const hasKeputihan = normalized.some(
    (item) =>
      String(item.category ?? '')
        .trim()
        .toLowerCase()
        .includes('keputihan') ||
      String(item.title ?? '')
        .toLowerCase()
        .includes('keputihan')
  );

  if (!hasKeputihan) {
    normalized.push(KEPUTIHAN_ARTICLE);
  }

  return normalized;
}

async function queryEducationWithTimeout(ms = 4000) {
  return Promise.race([
    prisma.health_educations.findMany({
      orderBy: { created_at: 'asc' },
    }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database query timeout')), ms)
    ),
  ]);
}

export async function GET() {
  try {
    const items = await queryEducationWithTimeout(4000);
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(FALLBACK_API_ARTICLES);
    }
    return NextResponse.json(
      formatArticles(items as Array<Record<string, unknown>>)
    );
  } catch {
    return NextResponse.json(FALLBACK_API_ARTICLES);
  }
}