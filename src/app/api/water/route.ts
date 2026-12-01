import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const DEFAULT_USER_ID = '11111111-1111-1111-1111-111111111111';

async function resolveUserId() {
  const existing = await prisma.users.findUnique({
    where: { id: DEFAULT_USER_ID },
    select: { id: true },
  });
  if (existing) return existing.id;

  const firstUser = await prisma.users.findFirst({
    select: { id: true },
  });
  if (firstUser) return firstUser.id;

  const created = await prisma.users.create({
    data: {
      id: DEFAULT_USER_ID,
      email: 'default@femora.local',
      name: 'Pengguna Femora',
    },
    select: { id: true },
  });
  return created.id;
}

export async function GET() {
  try {
    const userId = await resolveUserId();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const logs = await prisma.water_logs.findMany({
      where: {
        user_id: userId,
        logged_at: { gte: todayStart },
      },
      orderBy: { logged_at: 'desc' },
    });

    const total = logs.reduce((sum, item) => sum + item.amount_ml, 0);
    return NextResponse.json({ total, logs });
  } catch (error) {
    console.error('GET /api/water ERROR:', error);
    return NextResponse.json({ total: 0, logs: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedAmount = Number(body?.amount_ml);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'Jumlah air (amount_ml) harus berupa angka lebih dari 0.' },
        { status: 400 }
      );
    }

    const userId = await resolveUserId();

    const newLog = await prisma.water_logs.create({
      data: {
        user_id: userId,
        amount_ml: Math.round(parsedAmount),
        logged_at: new Date(),
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error('POST /api/water ERROR:', error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Gagal menyimpan catatan air', details: detail },
      { status: 500 }
    );
  }
}