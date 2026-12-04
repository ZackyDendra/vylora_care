import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const ISK_COMPLETE_CONTENT = `Infeksi Saluran Kemih (ISK) adalah infeksi yang terjadi ketika mikroorganisme—paling sering bakteri Escherichia coli (E. coli)—masuk dan berkembang biak di saluran kemih (uretra, kandung kemih, ureter, hingga ginjal). Di Indonesia, angka kejadian ISK diperkirakan berada di kisaran 90–100 kasus per 100.000 penduduk per tahun (sekitar 180.000 kasus baru per tahun menurut rujukan Depkes RI), dan lebih sering terjadi pada wanita.

Penyebab ISK:
• Bakteri E. coli dari saluran cerna masuk ke saluran kemih melalui uretra.
• Kebiasaan menahan buang air kecil dan kurang minum air putih.
• Cara membersihkan area genital yang kurang tepat (misalnya dari belakang ke depan) atau pakaian/pembalut yang lembap dan terlalu ketat.
• Aktivitas seksual, kehamilan, sumbatan/batu saluran kemih, atau penggunaan kateter urin.

Gejala ISK:
• Nyeri, perih, atau panas saat buang air kecil (anyang-anyangan).
• Sering buang air kecil dalam jumlah sedikit dan terasa tidak tuntas.
• Urine tampak keruh, berbau menyengat, atau kemerahan.
• Nyeri di perut bagian bawah; bila disertai demam, menggigil, mual, atau nyeri pinggang, segera periksakan ke dokter.`;

export async function GET() {
  try {
    const items = await prisma.health_educations.findMany({
      orderBy: { created_at: 'asc' },
    });

    const normalized = items.map((item) => {
      const titleLower = (item.title ?? '').toLowerCase();
      if (titleLower.includes('mengenal isk') || titleLower === 'isk') {
        return {
          ...item,
          content: ISK_COMPLETE_CONTENT,
        };
      }
      return item;
    });

    return NextResponse.json(normalized);
  } catch (error) {
    return NextResponse.json([]);
  }
}