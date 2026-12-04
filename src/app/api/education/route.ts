import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const MENGENAL_ISK_CONTENT = `Infeksi Saluran Kemih (ISK) terjadi ketika bakteri masuk ke saluran kemih dan berkembang biak di saluran kemih (uretra, kandung kemih, ureter, hingga ginjal). Di Indonesia, angka kejadian ISK diperkirakan berada di kisaran 90–100 kasus per 100.000 penduduk per tahun (sekitar 180.000 kasus baru per tahun menurut rujukan Depkes RI), dan lebih sering terjadi pada wanita.

Gejala ISK:
• Nyeri, perih, atau panas saat buang air kecil (anyang-anyangan).
• Sering buang air kecil dalam jumlah sedikit dan terasa tidak tuntas.
• Urine tampak keruh, berbau menyengat, atau kemerahan.
• Nyeri di perut bagian bawah; bila disertai demam, menggigil, mual, atau nyeri pinggang, segera periksakan ke dokter.

Mengenali tanda sejak awal membantu penanganan lebih cepat sehingga infeksi tidak menyebar ke saluran kemih atas.`;

const PENYEBAB_ISK_ARTICLE = {
  id: '5',
  category: 'ISK',
  title: 'Penyebab ISK',
  subtitle: 'Faktor pemicu bakteri masuk dan berkembang biak di saluran kemih.',
  content: `Penyebab utama ISK adalah masuknya bakteri—paling sering Escherichia coli (E. coli) dari saluran cerna—ke saluran kemih melalui uretra.

• Kebiasaan menahan buang air kecil terlalu lama dan kurang minum air putih.
• Cara membersihkan area genital yang kurang tepat (misalnya dari belakang ke depan).
• Pakaian dalam atau pembalut yang lembap, kurang menyerap keringat, atau terlalu ketat.
• Aktivitas seksual, kehamilan, sumbatan/batu saluran kemih, atau penggunaan kateter urin.`,
  icon_type: 'alert',
};

export async function GET() {
  try {
    const items = await prisma.health_educations.findMany({
      orderBy: { created_at: 'asc' },
    });

    const normalized: Array<Record<string, unknown>> = items.map((item) => {
      const titleLower = (item.title ?? '').toLowerCase();
      if (titleLower.includes('mengenal isk')) {
        return {
          ...item,
          content: MENGENAL_ISK_CONTENT,
        };
      }
      return { ...item };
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

    return NextResponse.json(normalized);
  } catch (error) {
    return NextResponse.json([]);
  }
}