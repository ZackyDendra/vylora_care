import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function handleUpdate(
  req: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = await Promise.resolve(context.params);
    const id = resolvedParams?.id;

    if (!id) {
      return NextResponse.json({ error: 'ID obat tidak valid.' }, { status: 400 });
    }

    const body = await req.json();
    const updateData: Prisma.medicationsUpdateInput = {};

    if (typeof body?.medicine_name === 'string' && body.medicine_name.trim()) {
      updateData.medicine_name = body.medicine_name.trim();
    }
    if (typeof body?.dosage === 'string' && body.dosage.trim()) {
      updateData.dosage = body.dosage.trim();
    }
    if (typeof body?.frequency === 'string' && body.frequency.trim()) {
      updateData.frequency = body.frequency.trim();
    }
    if (typeof body?.reminder_time === 'string' && body.reminder_time.trim()) {
      updateData.reminder_time = body.reminder_time.trim();
    }
    if (typeof body?.repeat_interval === 'string' && body.repeat_interval.trim()) {
      updateData.repeat_interval = body.repeat_interval.trim();
    }
    if (typeof body?.is_taken_today === 'boolean') {
      updateData.is_taken_today = body.is_taken_today;
    }
    if (typeof body?.end_date === 'string' && body.end_date.trim()) {
      const d = new Date(`${body.end_date.trim()}T00:00:00.000Z`);
      if (!Number.isNaN(d.getTime())) {
        updateData.end_date = d;
      }
    }

    const updated = await prisma.medications.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ id: updated.id, data: updated });
  } catch (error) {
    console.error('UPDATE /api/medications/[id] ERROR:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal memperbarui data obat.';
    return NextResponse.json(
      { error: 'Gagal mengubah data obat.', details: message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  return handleUpdate(req, context);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  return handleUpdate(req, context);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = await Promise.resolve(context.params);
    const id = resolvedParams?.id;

    if (!id) {
      return NextResponse.json({ error: 'ID obat tidak valid.' }, { status: 400 });
    }

    await prisma.medications.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('DELETE /api/medications/[id] ERROR:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal menghapus riwayat obat.';
    return NextResponse.json(
      { error: 'Gagal menghapus riwayat obat.', details: message },
      { status: 500 }
    );
  }
}