'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, User, Mail, ArrowRight } from 'lucide-react';
import type { ApiResponse, PublicUser } from '@/types';

type AuthMode = 'login' | 'forgot' | 'reset';

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json()) as ApiResponse<{ user: PublicUser }>;
      if (!json.ok) {
        setError(json.error);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestReset(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const json = (await res.json()) as ApiResponse<{ message: string }>;
      if (!json.ok) {
        setError(json.error);
      } else {
        setMessage(json.data.message);
        setMode('reset');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmReset(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, code, newPassword }),
      });
      const json = (await res.json()) as ApiResponse<null>;
      if (!json.ok) {
        setError(json.error);
      } else {
        setMessage('Password updated! You can sign in now.');
        setMode('login');
        setPassword('');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
      <h1 className="font-heading text-2xl font-bold text-navy">Luvantaz Solutions</h1>
      <p className="mt-1 text-sm text-slate-500">
        {mode === 'login' ? 'Sign in to the Trainee Portal' : 'Reset your password via Resend email'}
      </p>

      {error && (
        <div className="mt-4 rounded-xl bg-rose-soft px-4 py-3 text-sm font-medium text-rose">{error}</div>
      )}
      {message && (
        <div className="mt-4 rounded-xl bg-teal-soft px-4 py-3 text-sm font-medium text-teal-dark">{message}</div>
      )}

      {mode === 'login' && (
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin"
                className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal-soft"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal-soft"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal font-semibold text-white transition hover:bg-teal-dark disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'} <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => { setMode('forgot'); setError(''); setMessage(''); }}
            className="block w-full text-center text-xs font-semibold text-teal hover:underline"
          >
            Forgot password?
          </button>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Username</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. user1"
                className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-teal"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-teal font-semibold text-white hover:bg-teal-dark disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send 6-digit code'}
          </button>
          <button
            type="button"
            onClick={() => setMode('login')}
            className="block w-full text-center text-xs font-semibold text-slate-500 hover:underline"
          >
            Back to sign in
          </button>
        </form>
      )}

      {mode === 'reset' && (
        <form onSubmit={handleConfirmReset} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">6-digit code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-teal"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">New password</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-teal"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-teal font-semibold text-white hover:bg-teal-dark disabled:opacity-60"
          >
            {loading ? 'Updating...' : 'Reset password'}
          </button>
        </form>
      )}
    </div>
  );
}
