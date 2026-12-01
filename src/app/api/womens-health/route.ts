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

  const firstUser = await prisma.users.findFirst({ select: { id: true } });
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
    const logs = await prisma.womens_health_logs.findMany({
      orderBy: { created_at: 'desc' },
    });
    return NextResponse.json({ logs });
  } catch (error) {
    console.error('GET /api/womens-health ERROR:', error);
    return NextResponse.json({ logs: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const userId = await resolveUserId();

    const color = String(body?.color || '').trim();
    const texture = String(body?.texture || '').trim();
    const amount = String(body?.amount || '').trim();
    const odor = String(body?.odor || '').trim();

    if (!color || !texture || !amount || !odor) {
      return NextResponse.json(
        { error: 'Warna, tekstur, jumlah, dan bau wajib diisi.' },
        { status: 400 }
      );
    }

    const newLog = await prisma.womens_health_logs.create({
      data: {
        user_id: userId,
        color: color.slice(0, 50),
        texture: texture.slice(0, 50),
        amount: amount.slice(0, 50),
        odor: odor.slice(0, 50),
        has_itching: Boolean(body?.has_itching),
        has_irritation: Boolean(body?.has_irritation),
        has_pain: Boolean(body?.has_pain),
        logged_date: body?.logged_date ? new Date(body.logged_date) : new Date(),
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error('POST /api/womens-health ERROR:', error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Gagal menyimpan catatan kesehatan kewanitaan', details: detail },
      { status: 500 }
    );
  }
}