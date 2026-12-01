import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const items = await prisma.medications.findMany({
      orderBy: { created_at: 'desc' },
    });
    return NextResponse.json({ medications: items });
  } catch (error) {
    console.error('GET /api/medications ERROR:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal mengambil jadwal obat.';
    return NextResponse.json(
      { error: 'Gagal mengambil jadwal obat.', details: message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const medicineName =
      typeof body?.medicine_name === 'string' ? body.medicine_name.trim() : '';
    const dosage = typeof body?.dosage === 'string' ? body.dosage.trim() : '';
    const frequency =
      typeof body?.frequency === 'string' ? body.frequency.trim() : '';
    const reminderTime =
      typeof body?.reminder_time === 'string' && body.reminder_time.trim()
        ? body.reminder_time.trim()
        : '';
    const repeatInterval =
      typeof body?.repeat_interval === 'string' && body.repeat_interval.trim()
        ? body.repeat_interval.trim()
        : 'Setiap hari';
    const isTakenToday =
      typeof body?.is_taken_today === 'boolean' ? body.is_taken_today : false;

    const defaultEnd = new Date();
    defaultEnd.setDate(defaultEnd.getDate() + 7);

    let endDate: Date = defaultEnd;
    if (typeof body?.end_date === 'string' && body.end_date.trim()) {
      const parsed = new Date(`${body.end_date.trim()}T00:00:00.000Z`);
      if (!Number.isNaN(parsed.getTime())) {
        endDate = parsed;
      }
    }

    if (!medicineName || !dosage || !frequency) {
      return NextResponse.json(
        { error: 'Nama obat, dosis, dan frekuensi wajib diisi.' },
        { status: 400 }
      );
    }

    const createData: Prisma.medicationsCreateInput = {
      medicine_name: medicineName,
      dosage,
      frequency,
      reminder_time: reminderTime,
      repeat_interval: repeatInterval,
      end_date: endDate,
      is_taken_today: isTakenToday,
    };

    const created = await prisma.medications.create({
      data: createData,
    });

    return NextResponse.json({ id: created.id, data: created }, { status: 201 });
  } catch (error) {
    console.error('POST /api/medications ERROR:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal menyimpan pengingat obat.';
    return NextResponse.json(
      { error: 'Gagal menyimpan pengingat.', details: message },
      { status: 500 }
    );
  }
}