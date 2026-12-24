import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, requireUser, verifyPassword } from '@/lib/auth';
import { changePasswordSchema } from '@/lib/validators';

export async function POST(request: Request) {
  try {
    const me = await requireUser();
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: me.id } });
    if (!user || !(await verifyPassword(parsed.data.oldPassword, user.passwordHash))) {
      return NextResponse.json({ ok: false, error: 'Current password is wrong.' }, { status: 400 });
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({ where: { id: me.id }, data: { passwordHash: newHash } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: msg === 'UNAUTHORIZED' ? 401 : 500 });
  }
}
