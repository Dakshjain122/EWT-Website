import { useState, type FormEvent } from 'react';
import { usePageMeta } from '@/hooks/usePageMeta';

const AUTH_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const AUTH_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const IS_CONFIGURED = Boolean(AUTH_URL && AUTH_KEY);

export default function AdminPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  usePageMeta(
    'Admin gate',
    'Protected sign-in for TCET-EWT faculty and admins.',
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!IS_CONFIGURED) {
      setNotice('Sign-in is off in this preview, so admin controls stay locked.');
      return;
    }
    setNotice('Sign in with an admin or faculty account to continue.');
  }

  return (
    <div className="flex min-h-[calc(100svh-80px)] w-full items-center bg-cream graph-paper text-espresso">
      <div className="spread flex justify-center py-14 lg:py-20">
        <div className="w-full max-w-lg rounded-[32px] border border-rule bg-cream p-7 sm:p-10">
          <span className="stamp-tentative">Protected access</span>
          <h1 className="mt-4 font-display text-[36px] leading-[1.06] tracking-[-0.03em] text-espresso">
            Faculty and admin sign in
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            Only verified faculty and admin accounts can edit events, chapters, photo consent, or margin notes.
          </p>

          <div className="mt-6 rounded-[20px] bg-oat p-4 text-[14px] text-ink-2">
            <p className="font-mono-label text-[13px] font-medium text-espresso">
              Status: {IS_CONFIGURED ? 'Sign-in ready' : 'Read-only preview, locked'}
            </p>
            {!IS_CONFIGURED && (
              <p className="mt-1">
                Sign-in stays off until the live site connects faculty accounts.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="admin-email" className="font-mono-label text-[13px] text-ink-2">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!IS_CONFIGURED}
                className="register-input mt-1.5 disabled:opacity-60"
                placeholder="faculty@tcetmumbai.in"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="font-mono-label text-[13px] text-ink-2">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!IS_CONFIGURED}
                className="register-input mt-1.5 disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={!IS_CONFIGURED}
              className="btn-arch-dark w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sign in unavailable
            </button>
          </form>

          {notice && (
            <p role="status" className="mt-4 text-[13px] text-stamp-ink">
              {notice}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
