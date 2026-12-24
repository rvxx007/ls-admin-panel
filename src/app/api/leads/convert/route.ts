import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { nextPrefixedId, todayIso } from '@/lib/utils';

export async function POST(request: Request) {
  try {
    const me = await requireUser();
    const { leadId } = (await request.json()) as { leadId?: string };
    if (!leadId) {
      return NextResponse.json({ ok: false, error: 'leadId is required' }, { status: 400 });
    }

    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) return NextResponse.json({ ok: false, error: 'Lead not found.' }, { status: 404 });
    if (lead.callStatus === 'Converted') {
      return NextResponse.json({ ok: false, error: 'This lead is already added to Trainees.' }, { status: 400 });
    }

    const allTrainees = await prisma.trainee.findMany({ select: { id: true } });
    const newId = await nextPrefixedId('TR', allTrainees.map((t) => t.id));

    const trainee = await prisma.trainee.create({
      data: {
        id: newId,
        name: lead.name,
        contactNo: lead.contactNo,
        email: lead.email,
        status: 'In Training',
        joiningDate: todayIso(),
        notes: `Converted from lead ${lead.id}${lead.source ? ` (${lead.source})` : ''}`,
        updatedBy: me.name,
      },
    });

    const updatedLead = await prisma.lead.update({
      where: { id: lead.id },
      data: {
        callStatus: 'Converted',
        remarks: `${lead.remarks ? lead.remarks + '\n' : ''}Payment done · added to Trainees as ${trainee.id} on ${todayIso()}`,
        updatedBy: me.name,
      },
    });

    return NextResponse.json({ ok: true, data: { trainee, lead: updatedLead } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
