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
    const logs = await prisma.urinary_logs.findMany({
      orderBy: { created_at: 'desc' },
    });
    return NextResponse.json({ logs });
  } catch (error) {
    console.error('GET /api/urinary ERROR:', error);
    return NextResponse.json({ logs: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const userId = await resolveUserId();

    const now = new Date();
    const fallbackTime = now.toTimeString().slice(0, 5); // HH:MM
    const logTime = String(body?.log_time || fallbackTime).slice(0, 10);

    const newLog = await prisma.urinary_logs.create({
      data: {
        user_id: userId,
        log_time: logTime,
        log_date: body?.log_date ? new Date(body.log_date) : now,
        pain_during_urination: Boolean(body?.pain_during_urination),
        incomplete_emptying: Boolean(body?.incomplete_emptying),
        cloudy_or_bloody: Boolean(body?.cloudy_or_bloody),
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error('POST /api/urinary ERROR:', error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Gagal menyimpan catatan urin', details: detail },
      { status: 500 }
    );
  }
}