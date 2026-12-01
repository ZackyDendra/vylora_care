import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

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
      typeof body?.medicine_name === 'string' ? clip(body.medicine_name, 150) : '';
    const dosage = typeof body?.dosage === 'string' ? clip(body.dosage, 50) : '';
    const frequency =
      typeof body?.frequency === 'string' ? clip(body.frequency, 50) : '';
    const reminderTime =
      typeof body?.reminder_time === 'string' && body.reminder_time.trim()
        ? clip(body.reminder_time, 100)
        : '08:00';
    const repeatInterval =
      typeof body?.repeat_interval === 'string' && body.repeat_interval.trim()
        ? clip(body.repeat_interval, 50)
        : 'Setiap hari';
    const isTakenToday =
      typeof body?.is_taken_today === 'boolean' ? body.is_taken_today : false;

    if (!medicineName || !dosage || !frequency) {
      return NextResponse.json(
        { error: 'Nama obat, dosis, dan frekuensi wajib diisi.' },
        { status: 400 }
      );
    }

    const defaultEnd = new Date();
    defaultEnd.setUTCDate(defaultEnd.getUTCDate() + 7);
    let endDate = new Date(
      Date.UTC(
        defaultEnd.getUTCFullYear(),
        defaultEnd.getUTCMonth(),
        defaultEnd.getUTCDate()
      )
    );

    if (typeof body?.end_date === 'string' && body.end_date.trim()) {
      const dateStr = body.end_date.trim();
      const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (match) {
        endDate = new Date(
          Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        );
      } else {
        const parsed = new Date(dateStr);
        if (!Number.isNaN(parsed.getTime())) {
          endDate = new Date(
            Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
          );
        }
      }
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

    let message = 'Gagal menyimpan pengingat obat.';
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      message = `Prisma [${error.code}]: ${error.message.split('\n').pop() || error.message}`;
    } else if (error instanceof Prisma.PrismaClientValidationError) {
      message = `Validasi Prisma gagal: ${error.message.split('\n').pop() || error.message}`;
    } else if (error instanceof Error) {
      message = error.message;
    }

    return NextResponse.json(
      { error: 'Gagal menyimpan pengingat.', details: message },
      { status: 500 }
    );
  }
}