import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { saveUserSchema } from '@/lib/validators';

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      select: { id: true, username: true, name: true, role: true, active: true, email: true },
      orderBy: { username: 'asc' },
    });
    return NextResponse.json({ ok: true, data: users });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: msg === 'FORBIDDEN' ? 403 : 401 });
  }
}

export async function POST(request: Request) {
  try {
    const me = await requireAdmin();
    const body = await request.json();
    const parsed = saveUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const d = parsed.data;
    if (d.id === me.id && !d.active) {
      return NextResponse.json({ ok: false, error: 'You cannot deactivate yourself.' }, { status: 400 });
    }

    if (d.id) {
      await prisma.user.update({
        where: { id: d.id },
        data: {
          username: d.username,
          name: d.name,
          role: d.role,
          active: d.active,
          email: d.email || null,
          ...(d.password ? { passwordHash: await hashPassword(d.password) } : {}),
        },
      });
    } else {
      if (!d.password) {
        return NextResponse.json({ ok: false, error: 'Password is required for a new user.' }, { status: 400 });
      }
      await prisma.user.create({
        data: {
          username: d.username,
          name: d.name,
          role: d.role,
          active: d.active,
          email: d.email || null,
          passwordHash: await hashPassword(d.password),
        },
      });
    }

    const users = await prisma.user.findMany({
      select: { id: true, username: true, name: true, role: true, active: true, email: true },
      orderBy: { username: 'asc' },
    });
    return NextResponse.json({ ok: true, data: users });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error';
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
