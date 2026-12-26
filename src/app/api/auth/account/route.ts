import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Pastikan nama cookie ini sama dengan yang dipakai di /api/auth/me dan /api/auth/login
const SESSION_COOKIE_NAME = 'vylora_session';

export async function DELETE() {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!userId) {
      return NextResponse.json({ error: 'Tidak terautentikasi.' }, { status: 401 });
    }

    // Karena semua relasi di schema.prisma sudah onDelete: Cascade,
    // menghapus record user otomatis menghapus water_logs, urinary_logs,
    // womens_health_logs, dan medications milik user tersebut.
    await prisma.users.delete({
      where: { id: userId },
    });

    const response = NextResponse.json({
      ok: true,
      message: 'Akun dan seluruh data berhasil dihapus.',
    });

    response.cookies.set(SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus akun.' },
      { status: 500 }
    );
  }
}