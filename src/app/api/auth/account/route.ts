import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { SESSION_COOKIE } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get(SESSION_COOKIE)?.value;

    if (!userId) {
      return NextResponse.json({ error: 'Tidak terautentikasi.' }, { status: 401 });
    }

    const existingUser = await prisma.users.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!existingUser) {
      return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
    }

    await prisma.users.delete({
      where: { id: userId },
    });

    const response = NextResponse.json({
      ok: true,
      message: 'Akun dan seluruh data berhasil dihapus.',
    });

    response.cookies.set(SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('DELETE ACCOUNT ERROR:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus akun.' },
      { status: 500 }
    );
  }
}