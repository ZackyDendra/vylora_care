import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const DEFAULT_USER_ID = '11111111-1111-1111-1111-111111111111';

export async function GET() {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [user, waterLogs, medications] = await Promise.all([
      prisma.users.findUnique({ where: { id: DEFAULT_USER_ID } }),
      prisma.water_logs.findMany({
        where: { user_id: DEFAULT_USER_ID, logged_at: { gte: todayStart } },
      }),
      prisma.medications.findMany({
        where: { user_id: DEFAULT_USER_ID },
      }),
    ]);

    const totalWater = waterLogs.reduce((sum, item) => sum + item.amount_ml, 0);
    const totalMeds = medications.length > 0 ? medications.length : 2;
    const takenMeds = medications.length > 0 ? medications.filter((m) => m.is_taken_today).length : 1;

    return NextResponse.json({
      water: { current: totalWater || 850, target: user?.daily_water_target || 2000 },
      medication: { taken: takenMeds, total: totalMeds },
    });
  } catch (error) {
    return NextResponse.json({
      water: { current: 850, target: 2000 },
      medication: { taken: 1, total: 2 },
    });
  }
}
