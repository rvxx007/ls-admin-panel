import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import { sendPasswordResetEmail } from '@/lib/resend';
import { confirmResetSchema, requestResetSchema } from '@/lib/validators';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Step 2: confirm code & reset password
    if ('code' in body) {
      const parsed = confirmResetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
      }
      const username = parsed.data.username.toLowerCase();
      const token = await prisma.passwordResetToken.findFirst({
        where: { username, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: 'desc' },
      });
      if (!token) {
        return NextResponse.json({ ok: false, error: 'This code has expired. Please request a new one.' }, { status: 400 });
      }
      if (token.tries >= 5) {
        await prisma.passwordResetToken.deleteMany({ where: { username } });
        return NextResponse.json({ ok: false, error: 'Too many wrong codes. Please request a new one.' }, { status: 400 });
      }
      if (token.code !== parsed.data.code) {
        await prisma.passwordResetToken.update({ where: { id: token.id }, data: { tries: { increment: 1 } } });
        return NextResponse.json({ ok: false, error: 'Wrong code. Please check the email and try again.' }, { status: 400 });
      }

      await prisma.user.update({
        where: { username },
        data: { passwordHash: await hashPassword(parsed.data.newPassword) },
      });
      await prisma.passwordResetToken.deleteMany({ where: { username } });
      return NextResponse.json({ ok: true });
    }

    // Step 1: request 6-digit code via Resend
    const parsed = requestResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const genericMessage =
      'If this username exists, a 6-digit code has been emailed to the address registered for it (or to the admin if none is set). Valid for 15 minutes.';

    const username = parsed.data.username.toLowerCase();
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !user.active) {
      return NextResponse.json({ ok: true, data: { message: genericMessage } });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    await prisma.passwordResetToken.create({
      data: {
        username,
        code,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    const admin = await prisma.user.findFirst({ where: { role: 'admin', active: true, email: { not: null } } });
    const to = user.email || admin?.email || process.env.REMINDER_EMAIL;
    if (to && process.env.RESEND_API_KEY) {
      await sendPasswordResetEmail({
        to,
        name: user.name,
        username: user.username,
        code,
        forOther: !user.email,
      });
    }

    return NextResponse.json({ ok: true, data: { message: genericMessage } });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to process reset request.' }, { status: 500 });
  }
}
