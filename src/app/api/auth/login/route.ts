import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSession, verifyPassword } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import type { PublicUser, UserRole } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const username = parsed.data.username.toLowerCase();
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !user.active || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ ok: false, error: 'Wrong username or password.' }, { status: 401 });
    }

    const publicUser: PublicUser = {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role as UserRole,
      active: user.active,
      email: user.email ?? '',
    };

    await createSession(publicUser);
    return NextResponse.json({ ok: true, data: { user: publicUser } });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ ok: false, error: 'Server error' }, { status: 500 });
  }
}
