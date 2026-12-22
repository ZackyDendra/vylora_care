import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { SESSION_COOKIE } from '@/lib/auth';

const BLOCKED_DOMAINS = new Set([
  'gmial.com',
  'gamil.com',
  'gnail.com',
  'gmai.com',
  'yaho.com',
  'yahooo.com',
  'hotmial.com',
  'outlok.com',
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'sharklasers.com',
  'trashmail.com',
  'example.com',
  'test.com',
]);

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      name?: string;
      full_name?: string;
      email?: string;
      password?: string;
      daily_water_target?: number | string;
      daily_water_target_ml?: number | string;
    } | null;

    const rawName = (body?.name ?? body?.full_name ?? '').trim();
    const rawEmail = (body?.email ?? '').toLowerCase().trim();
    const rawPassword = body?.password ?? '';
    const rawWater = body?.daily_water_target ?? body?.daily_water_target_ml ?? 2000;

    if (!rawName || !rawEmail || !rawPassword) {
      return NextResponse.json(
        { error: 'Nama, email, dan password wajib diisi.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
    if (!emailRegex.test(rawEmail)) {
      return NextResponse.json(
        { error: 'Format email tidak valid.' },
        { status: 400 }
      );
    }

    const domain = rawEmail.split('@')[1] || '';
    if (BLOCKED_DOMAINS.has(domain)) {
      return NextResponse.json(
        { error: `Domain email "${domain}" tidak diizinkan.` },
        { status: 400 }
      );
    }

    if (rawPassword.length < 8 || !/[A-Za-z]/.test(rawPassword) || !/\d/.test(rawPassword)) {
      return NextResponse.json(
        { error: 'Password minimal 8 karakter dan harus mengandung huruf serta angka.' },
        { status: 400 }
      );
    }

    const existing = await prisma.users.findUnique({
      where: { email: rawEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar. Silakan login.' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const parsedWater = Number(rawWater);
    const safeWaterTarget =
      Number.isFinite(parsedWater) && parsedWater >= 500 && parsedWater <= 6000
        ? Math.round(parsedWater)
        : 2000;

    const user = await prisma.users.create({
      data: {
        name: rawName,
        email: rawEmail,
        password: hashedPassword,
        daily_water_target: safeWaterTarget,
      },
    });

    const res = NextResponse.json(
      { user: { id: user.id, name: user.name, email: user.email } },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE, user.id, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (error) {
    console.error('REGISTER ERROR:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal mendaftarkan akun.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}