import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [medications, waterLogs, urinaryLogs, womensHealthLogs] = await Promise.all([
      prisma.medications.findMany({
        orderBy: { created_at: 'desc' },
      }),
      prisma.water_logs.findMany({
        orderBy: { logged_at: 'desc' },
      }),
      prisma.urinary_logs.findMany({
        orderBy: { created_at: 'desc' },
      }),
      prisma.womens_health_logs.findMany({
        orderBy: { created_at: 'desc' },
      }),
    ]);

    return NextResponse.json({
      medications,
      water_logs: waterLogs,
      urinary_logs: urinaryLogs,
      womens_health_logs: womensHealthLogs,
    });
  } catch (error) {
    console.error('GET /api/history ERROR:', error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Gagal mengambil data riwayat gabungan.', details: detail },
      { status: 500 }
    );
  }
}