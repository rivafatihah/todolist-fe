'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';
import { useSession } from '@/lib/session';

const inputClass =
  'block w-full rounded-xl border border-line bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200';

export default function RegisterPage() {
  const router = useRouter();
  const session = useSession();
  const redirectTimer = useRef(null);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) {
      router.replace('/dashboard');
    }
  }, [session, router]);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading || successMsg) return;

    setError('');
    setSuccessMsg('');

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);

    try {
      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: {
          nama: nama.trim(),
          email: email.trim(),
          password,
        },
      });

      setSuccessMsg(res?.message || 'Registrasi berhasil! Mengalihkan ke halaman login...');

      redirectTimer.current = setTimeout(() => {
        router.replace('/login');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  if (session !== null) {
    return (
      <div className="auth-card rounded-[26px] border border-line bg-paper p-8 text-center paper-shadow">
        <p className="font-display text-xl italic text-ink">Sebentar...</p>
        <p className="mt-2 text-sm text-ink-soft">
          {session === undefined
            ? 'Memeriksa sesi kamu.'
            : 'Sesi ditemukan. Mengalihkan ke dashboard.'}
        </p>
      </div>
    );
  }

  return (
    <div className="auth-card animate-rise">
      <div className="mb-6">
        <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-lilac-600">
          <span className="h-px w-6 bg-lilac-400" />
          Akun baru
        </p>
        <h1 className="mt-3 font-display text-[2.15rem] font-medium leading-tight tracking-[-0.025em] text-ink">
          Mulai mencatat.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Cukup satu akun untuk menaruh semua tugas harian di satu tempat.
        </p>
      </div>

      <div className="rounded-[26px] border border-line bg-paper p-6 paper-shadow sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-danger-border bg-danger-surface px-3.5 py-2.5 text-sm leading-relaxed text-danger-text"
          >
            {error}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-mint-200 bg-mint-50 px-3.5 py-2.5 text-sm leading-relaxed text-mint-700"
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-nama" className="mb-1.5 block text-sm font-medium text-ink">
              Nama Lengkap
            </label>
            <input
              id="register-nama"
              name="nama"
              type="text"
              required
              maxLength={100}
              autoComplete="name"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Riva"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              required
              maxLength={100}
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="register-password" className="mb-1.5 block text-sm font-medium text-ink">
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint transition hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                {!showPassword ? (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                    <path d="m3.5 3.5 13 13M8.4 5.7A8.7 8.7 0 0 1 10 5.5c4.9 0 7.5 4.5 7.5 4.5a12.6 12.6 0 0 1-2.3 2.8M6 7.2A12.6 12.6 0 0 0 2.5 10s2.6 4.5 7.5 4.5c.9 0 1.7-.2 2.4-.4M8.5 8.6a2.2 2.2 0 0 0 3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                    <path d="M2.5 10s2.6-4.5 7.5-4.5 7.5 4.5 7.5 4.5-2.6 4.5-7.5 4.5S2.5 10 2.5 10Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || Boolean(successMsg)}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Mendaftarkan...' : successMsg ? 'Berhasil' : 'Daftar'}
            {!loading && !successMsg && (
              <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M3.5 9h10M9.5 5l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-dashed border-line pt-5 text-center text-sm text-ink-soft">
          Sudah punya akun?{' '}
          <Link
            href="/login"
            className="font-semibold text-lilac-600 underline decoration-lilac-300 decoration-1 underline-offset-4 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            Masuk di sini
          </Link>
        </div>
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-ink-faint">
        Akunmu hanya berisi daftar tugasmu sendiri.
      </p>
    </div>
  );
}
