import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import LoginForm from '@/components/LoginForm';

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect('/');

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-navy via-navy-light to-[#1d5f74] p-12 text-white lg:flex">
        <div>
          <span className="inline-block rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold tracking-wider uppercase">
            Luvantaz Solutions
          </span>
        </div>
        <div>
          <h2 className="font-heading text-4xl font-bold leading-tight">
            Train. Place. <br />
            <span className="text-[#e3b95a]">Grow careers.</span>
          </h2>
          <p className="mt-4 max-w-md text-white/75">
            Strictly typed Next.js Trainee Portal with server-side Prisma database, secure HttpOnly JWT auth, and Resend email integration.
          </p>
        </div>
        <p className="text-xs text-white/50">© Luvantaz Solutions · Internal use only</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <LoginForm />
      </div>
    </main>
  );
}
