import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';

export async function GET() {
  try {
    const me = await requireUser();
    const [Trainees, Placements, Applications, Leads, Jobs, Outbox, Companies, FollowUps] = await Promise.all([
      prisma.trainee.findMany({ orderBy: { id: 'desc' } }),
      prisma.placement.findMany({ orderBy: { id: 'desc' } }),
      prisma.application.findMany({ orderBy: { id: 'desc' } }),
      prisma.lead.findMany({ orderBy: { id: 'desc' } }),
      prisma.job.findMany({ orderBy: { id: 'desc' } }),
      me.role === 'admin'
        ? prisma.outbox.findMany({ orderBy: { id: 'desc' } })
        : prisma.outbox.findMany({
            select: { id: true, traineeId: true, to: true, kind: true, status: true },
            orderBy: { id: 'desc' },
          }),
      prisma.company.findMany({ orderBy: { id: 'desc' } }),
      prisma.followUp.findMany({ orderBy: { id: 'desc' } }),
    ]);

    return NextResponse.json({
      ok: true,
      data: {
        user: me,
        records: { Trainees, Placements, Applications, Leads, Jobs, Outbox, Companies, FollowUps },
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: msg === 'UNAUTHORIZED' ? 401 : 500 });
  }
}
