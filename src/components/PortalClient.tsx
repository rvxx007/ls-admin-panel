'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Users, Target, Award, Briefcase, Mail, Send, RefreshCw } from 'lucide-react';
import type { ApiResponse, PortalStats, PublicUser } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface PortalClientProps {
  user: PublicUser;
  stats: PortalStats;
}

export default function PortalClient({ user, stats }: PortalClientProps) {
  const router = useRouter();
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [sendingDigest, setSendingDigest] = useState<boolean>(false);

  async function handleLogout(): Promise<void> {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  async function handleSendDigest(): Promise<void> {
    setSendingDigest(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/email/digest', { method: 'POST' });
      const json = (await res.json()) as ApiResponse<{ sentTo: string }>;
      if (!json.ok) setStatusMsg(`Error: ${json.error}`);
      else setStatusMsg(`Daily reminder sent via Resend to ${json.data.sentTo}`);
    } finally {
      setSendingDigest(false);
    }
  }

  const rate = stats.trainees ? Math.round((stats.placed / stats.trainees) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="font-heading text-xl font-bold text-navy">Luvantaz Solutions · Trainee Portal</h1>
            <p className="text-xs text-slate-500">
              Signed in as <b>{user.name}</b> (@{user.username}) · <span className="uppercase">{user.role}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <button
                onClick={handleSendDigest}
                disabled={sendingDigest}
                className="flex items-center gap-2 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60"
              >
                <Mail className="h-4 w-4" />
                {sendingDigest ? 'Sending...' : 'Send Daily Digest'}
              </button>
            )}
            <button
              onClick={() => router.refresh()}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {statusMsg && (
          <div className="mb-6 rounded-xl bg-teal-soft px-4 py-3 text-sm font-medium text-teal-dark">
            {statusMsg}
          </div>
        )}

        <section className="rounded-2xl bg-gradient-to-r from-navy via-navy-light to-[#1d5f74] p-8 text-white shadow-lg">
          <h2 className="font-heading text-2xl font-bold">Welcome back, {user.name}</h2>
          <p className="mt-1 text-white/75">
            Next.js 15 App Router backend is live with Prisma ORM (PostgreSQL), strict TypeScript, and Resend email delivery.
          </p>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Total Trainees</span>
              <Users className="h-5 w-5 text-navy" />
            </div>
            <p className="mt-3 font-heading text-3xl font-bold text-navy">{stats.trainees}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Placed</span>
              <Award className="h-5 w-5 text-teal" />
            </div>
            <p className="mt-3 font-heading text-3xl font-bold text-teal">{stats.placed}</p>
            <p className="mt-1 text-xs text-slate-500">{rate}% placement rate</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Leads</span>
              <Target className="h-5 w-5 text-gold" />
            </div>
            <p className="mt-3 font-heading text-3xl font-bold text-slate-900">{stats.leads}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Fees Collected</span>
              <Send className="h-5 w-5 text-gold" />
            </div>
            <p className="mt-3 font-heading text-3xl font-bold text-slate-900">
              {formatCurrency(stats.feesCollected)}
            </p>
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 font-heading text-base font-semibold text-navy">
              <Briefcase className="h-5 w-5 text-teal" /> Backend API Endpoints Ready
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><code>POST /api/auth/login</code> — bcrypt + HttpOnly JWT cookie</li>
              <li><code>POST /api/auth/reset-password</code> — 6-digit code via Resend</li>
              <li><code>GET /api/records</code> — role-scoped data loader</li>
              <li><code>POST /api/leads/convert</code> — convert lead to trainee</li>
              <li><code>POST /api/email/send-hr</code> — batch HR emails via Resend</li>
              <li><code>POST /api/email/digest</code> — daily reminder email via Resend</li>
              <li><code>GET/POST /api/users</code> — admin team management</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 font-heading text-base font-semibold text-navy">
              <Mail className="h-5 w-5 text-gold" /> Quick Numbers
            </div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>Job Board Openings: <b>{stats.jobs}</b></p>
              <p>Logged Applications: <b>{stats.applications}</b></p>
              <p className="pt-2 text-xs text-slate-400">
                Tip: Run <code>npm run db:studio</code> to browse or edit all database tables directly.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
