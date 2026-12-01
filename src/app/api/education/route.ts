import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const items = await prisma.health_educations.findMany({
      orderBy: { created_at: 'asc' },
    });
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json([]);
  }
}
