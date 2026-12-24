import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { sendDigestEmail } from '@/lib/resend';
import { todayIso } from '@/lib/utils';

export async function POST() {
  try {
    await requireAdmin();
    const today = todayIso();
    const [leads, followUps, placements] = await Promise.all([
      prisma.lead.findMany({ where: { nextFollowUp: { lte: today } } }),
      prisma.followUp.findMany({ where: { status: 'Open', followUpDate: { lte: today } } }),
      prisma.placement.findMany(),
    ]);

    const pendingEmi = placements.filter(
      (p) => (p.emi1Amount && !p.emi1ReceivedOn) || (p.emi2Amount && !p.emi2ReceivedOn)
    );

    const to = process.env.REMINDER_EMAIL;
    if (!to) {
      return NextResponse.json({ ok: false, error: 'REMINDER_EMAIL is not configured.' }, { status: 400 });
    }

    const html = `
      <h3>Leads to call (${leads.length})</h3>
      <ul>${leads.map((l) => `<li><b>${l.name}</b> ${l.contactNo} — ${l.callStatus}</li>`).join('')}</ul>
      <h3>Follow-ups due (${followUps.length})</h3>
      <ul>${followUps.map((f) => `<li><b>${f.name}</b> ${f.contactNo ?? ''} — ${f.note ?? ''}</li>`).join('')}</ul>
      <h3>Fee EMIs pending (${pendingEmi.length})</h3>
      <ul>${pendingEmi.map((p) => `<li><b>${p.traineeName}</b> — ${p.company}</li>`).join('')}</ul>
    `;

    await sendDigestEmail({
      to,
      leadsCount: leads.length,
      followUpsCount: followUps.length,
      pendingEmiCount: pendingEmi.length,
      html,
    });

    return NextResponse.json({ ok: true, data: { sentTo: to } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: msg === 'FORBIDDEN' ? 403 : 500 });
  }
}
