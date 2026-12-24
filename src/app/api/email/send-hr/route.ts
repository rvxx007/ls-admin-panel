import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { sendHrApplicationEmail } from '@/lib/resend';
import { companyFromEmail } from '@/lib/company';
import { sendHrSchema } from '@/lib/validators';
import { nextPrefixedId, todayIso } from '@/lib/utils';
import type { HrEmailResult } from '@/types';

export async function POST(request: Request) {
  try {
    const me = await requireUser();
    const body = await request.json();
    const parsed = sendHrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const { items, opts = {} } = parsed.data;
    const trainees = await prisma.trainee.findMany();
    const traineeById = new Map(trainees.map((t) => [t.id, t]));
    const existingApps = await prisma.application.findMany();
    const existingOutbox = await prisma.outbox.findMany({ select: { id: true } });

    const outboxIds = existingOutbox.map((o) => o.id);
    const appIds = existingApps.map((a) => a.id);
    const results: HrEmailResult[] = [];
    const kind = opts.kind ?? 'Application';

    for (const item of items) {
      const trainee = traineeById.get(item.traineeId);
      const hrEmail = item.hrEmail.trim().toLowerCase();
      const company = item.company?.trim() || companyFromEmail(hrEmail);

      if (!trainee) {
        results.push({ traineeId: item.traineeId, trainee: '?', hrEmail, status: 'failed', note: 'Candidate not found' });
        continue;
      }

      if (opts.skipDuplicates && kind === 'Application') {
        const dup = existingApps.some(
          (a) =>
            a.traineeName.toLowerCase().trim() === trainee.name.toLowerCase().trim() &&
            (a.companyHrEmail?.toLowerCase().includes(hrEmail) ||
              a.company.toLowerCase().replace(/[^a-z0-9]/g, '') === company.toLowerCase().replace(/[^a-z0-9]/g, ''))
        );
        if (dup) {
          results.push({ traineeId: trainee.id, trainee: trainee.name, hrEmail, status: 'skipped', note: `Already applied to ${company}` });
          continue;
        }
      }

      try {
        const sent = await sendHrApplicationEmail({
          to: hrEmail,
          subject: item.subject,
          body: item.body,
          candidateName: trainee.name,
          replyTo: trainee.email ?? undefined,
          cc: opts.cc && trainee.email ? trainee.email : undefined,
        });

        const obId = await nextPrefixedId('OB', outboxIds);
        outboxIds.push(obId);
        await prisma.outbox.create({
          data: {
            id: obId,
            sender: trainee.email ?? process.env.RESEND_FROM_EMAIL ?? '',
            traineeId: trainee.id,
            traineeName: trainee.name,
            to: hrEmail,
            company,
            position: item.position ?? '',
            subject: item.subject,
            body: item.body,
            ccCandidate: opts.cc ? 'Yes' : '',
            kind,
            campaign: opts.campaign ?? '',
            status: 'Sent',
            sentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            resendId: sent.id,
            updatedBy: me.name,
          },
        });

        if (opts.log !== false) {
          const apId = await nextPrefixedId('AP', appIds);
          appIds.push(apId);
          await prisma.application.create({
            data: {
              id: apId,
              traineeName: trainee.name,
              date: todayIso(),
              company,
              companyHrEmail: hrEmail,
              position: item.position ?? '',
              feedback: kind === 'Application' ? 'Email sent to HR' : `${kind} email sent`,
              updatedBy: me.name,
            },
          });
        }

        results.push({ traineeId: trainee.id, trainee: trainee.name, hrEmail, status: 'sent', note: 'Sent via Resend', resendId: sent.id });
      } catch (err) {
        results.push({
          traineeId: trainee.id,
          trainee: trainee.name,
          hrEmail,
          status: 'failed',
          note: err instanceof Error ? err.message : 'Send failed',
        });
      }
    }

    return NextResponse.json({ ok: true, data: { results } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: msg === 'UNAUTHORIZED' ? 401 : 500 });
  }
}
