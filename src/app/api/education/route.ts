import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const UPDATED_ISK_CONTENT =
  'Infeksi Saluran Kemih (ISK) adalah infeksi akibat mikroorganisme—paling sering bakteri Escherichia coli (E. coli)—yang masuk dan berkembang biak di saluran kemih (uretra, kandung kemih, ureter, hingga ginjal). Di Indonesia, angka kejadian ISK diperkirakan berada di kisaran 90–100 kasus per 100.000 penduduk per tahun (sekitar 180.000 kasus baru per tahun menurut rujukan Depkes RI), dan lebih sering terjadi pada wanita.\n\n' +
  'Penyebab ISK:\n' +
  '• Bakteri E. coli dari saluran cerna masuk ke saluran kemih melalui uretra.\n' +
  '• Kebiasaan menahan buang air kecil dan kurang minum air putih.\n' +
  '• Cara membersihkan area genital yang kurang tepat (misalnya dari belakang ke depan) atau pakaian/pembalut yang lembap dan terlalu ketat.\n' +
  '• Aktivitas seksual, kehamilan, sumbatan/batu saluran kemih, atau penggunaan kateter urin.\n\n' +
  'Gejala ISK:\n' +
  '• Nyeri, perih, atau panas saat buang air kecil (anyang-anyangan).\n' +
  '• Sering buang air kecil dalam jumlah sedikit dan terasa tidak tuntas.\n' +
  '• Urine tampak keruh, berbau menyengat, atau kemerahan.\n' +
  '• Nyeri di perut bagian bawah; bila disertai demam, menggigil, mual, atau nyeri pinggang, segera periksakan ke dokter.\n\n' +
  'Mengenali tanda sejak awal membantu penanganan lebih cepat sehingga infeksi tidak menyebar ke saluran kemih atas.';

export async function GET() {
  try {
    const items = await prisma.health_educations.findMany({
      orderBy: { created_at: 'asc' },
    });

    const enrichedItems = items.map((item) => {
      if (item.title.toLowerCase().includes('mengenal isk')) {
        return {
          ...item,
          content: UPDATED_ISK_CONTENT,
        };
      }
      return item;
    });

    return NextResponse.json(enrichedItems);
  } catch (error) {
    return NextResponse.json([]);
  }
}