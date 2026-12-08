'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/brand/Logo';
import OverdueAlert from './overdue-alert';
import { useDashboard } from './dashboard-provider';

const navigation = [
  { href: '/dashboard', label: 'Ringkasan' },
  { href: '/dashboard/tugas', label: 'Tugas' },
  { href: '/dashboard/kalender', label: 'Kalender' },
  { href: '/dashboard/profil', label: 'Profil' },
];

function isCurrent(pathname, href) {
  if (href === '/dashboard') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function LoadingScreen({ redirecting = false }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="scene-in text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <p className="mt-8 font-display text-2xl italic text-ink">Sebentar...</p>
        <p className="mt-2 text-sm text-ink-soft">
          {redirecting ? 'Mengalihkan ke halaman login.' : 'Memeriksa sesi kamu.'}
        </p>
      </div>
    </main>
  );
}

function Toast({ toast, onAction }) {
  if (!toast) return null;

  const error = toast.tone === 'error';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">
      <div
        role="status"
        className={`animate-toast flex max-w-md items-center gap-3 rounded-full border py-2.5 pl-4 pr-3 text-sm shadow-[0_24px_60px_-32px_rgba(43,36,51,0.6)] ${
          error
            ? 'border-rose-200 bg-rose-50 text-rose-700'
            : 'border-mint-200 bg-paper text-ink'
        }`}
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
            error ? 'bg-rose-100 text-rose-700' : 'bg-mint-100 text-mint-700'
          }`}
        >
          {error ? (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M8 4v4.5M8 11.5v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="m3.5 8.3 2.8 2.8 6.2-6.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
        {toast.actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className={`pointer-events-auto shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold underline-offset-4 transition hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              error
                ? 'text-rose-700 hover:text-rose-800 focus-visible:ring-rose-300 focus-visible:ring-offset-rose-50'
                : 'text-mint-700 hover:text-mint-500 focus-visible:ring-mint-500 focus-visible:ring-offset-paper'
            }`}
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const {
    session,
    displayName,
    initial,
    error,
    clearError,
    logout,
    toast,
    runToastAction,
  } = useDashboard();

  if (session === undefined) return <LoadingScreen />;
  if (!session) return <LoadingScreen redirecting />;

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-40 border-b border-line/90 bg-cream/95 backdrop-blur-md">
        <div className="dashboard-container flex h-16 items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px] lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <Logo
              href="/dashboard"
              ariaLabel="Kiroku, ke ringkasan"
              markClassName="h-8 w-8"
              textClassName="text-[1.15rem]"
            />
            <span className="hidden h-4 w-px bg-line sm:block" />
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint sm:inline">
              Ruang kerja
            </span>
          </div>

          <nav
            aria-label="Navigasi dashboard"
            className="hidden items-center gap-0.5 rounded-full border border-line bg-paper p-1 md:flex"
          >
            {navigation.map((item) => {
              const active = isCurrent(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                    active
                      ? 'bg-ink text-cream shadow-[0_8px_20px_-14px_rgba(43,36,51,0.9)]'
                      : 'text-ink-soft hover:bg-lilac-50 hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/profil"
              title="Buka profil"
              className="flex items-center gap-2.5 rounded-full border border-line bg-paper py-1 pl-1 pr-2.5 transition hover:border-ink/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:pr-3"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-display text-[11px] text-cream">
                {initial}
              </span>
              <span className="hidden max-w-[140px] truncate text-xs font-medium text-ink sm:block">
                {displayName}
              </span>
            </Link>
            <button
              type="button"
              onClick={logout}
              aria-label="Keluar akun"
              title="Keluar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink/25 hover:bg-paper hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M6 3H3.5v10H6M9.5 5.5 12 8l-2.5 2.5M5.5 8H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi dashboard mobile"
          className="dashboard-container flex gap-1.5 overflow-x-auto px-5 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
        >
          {navigation.map((item) => {
            const active = isCurrent(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                  active
                    ? 'border-ink bg-ink text-cream'
                    : 'border-line bg-paper text-ink-soft hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {error && (
        <div className="dashboard-container mt-4 px-5 sm:px-8 lg:px-10">
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-700"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={clearError}
              aria-label="Tutup pesan kesalahan"
              className="shrink-0 rounded p-0.5 transition hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <main className="dashboard-container flex-1 px-5 pb-16 sm:px-8 lg:px-10">
        {children}
      </main>

      <footer className="dashboard-container flex items-center justify-between border-t border-line px-5 py-5 text-[11px] text-ink-faint sm:px-8 lg:px-10">
        <p>Catat, kerjakan, centang.</p>
        <p>Kiroku</p>
      </footer>

      <Toast toast={toast} onAction={runToastAction} />
      <OverdueAlert />
    </div>
  );
}
