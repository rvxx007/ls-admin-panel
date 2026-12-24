import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import PortalClient from '@/components/PortalClient';

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const [trainees, placed, leads, jobs, applications, placements] = await Promise.all([
    prisma.trainee.count(),
    prisma.trainee.count({ where: { status: 'Placed' } }),
    prisma.lead.count(),
    prisma.job.count(),
    prisma.application.count(),
    prisma.placement.findMany({
      select: { emi1Amount: true, emi1ReceivedOn: true, emi2Amount: true, emi2ReceivedOn: true },
    }),
  ]);

  let feesCollected = 0;
  for (const p of placements) {
    if (p.emi1ReceivedOn && p.emi1Amount) feesCollected += p.emi1Amount;
    if (p.emi2ReceivedOn && p.emi2Amount) feesCollected += p.emi2Amount;
  }

  return (
    <PortalClient
      user={user}
      stats={{ trainees, placed, leads, jobs, applications, feesCollected }}
    />
  );
}
