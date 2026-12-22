'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import ThemeMenu from '@/components/theme/theme-menu';
import DashboardSidebar from './dashboard-sidebar';
import OverdueAlert from './overdue-alert';
import { useDashboard } from './dashboard-provider';

function MenuIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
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
            ? 'border-danger-border bg-danger-surface text-danger-text'
            : 'border-mint-200 bg-paper text-ink'
        }`}
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
            error ? 'bg-danger-soft text-danger-text' : 'bg-mint-100 text-mint-700'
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
                ? 'text-danger-text hover:text-ink focus-visible:ring-danger focus-visible:ring-offset-danger-surface'
                : 'text-mint-700 hover:text-primary focus-visible:ring-primary focus-visible:ring-offset-paper'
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
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileNavToggleRef = useRef(null);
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

  useEffect(() => {
    if (!mobileNavOpen) return undefined;

    const toggle = mobileNavToggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileNavOpen(false);
      }
    }

    function handlePopState() {
      setMobileNavOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
      toggle?.focus();
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const onChange = (event) => {
      if (event.matches) setMobileNavOpen(false);
    };

    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  if (session === undefined) return <LoadingScreen />;
  if (!session) return <LoadingScreen redirecting />;

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      <DashboardSidebar
        expanded={sidebarExpanded}
        onToggleExpanded={() => setSidebarExpanded((value) => !value)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-line/90 bg-cream/95 backdrop-blur-md">
          <div className="dashboard-container flex h-16 items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px] lg:px-10">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button
                ref={mobileNavToggleRef}
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Buka navigasi"
                aria-expanded={mobileNavOpen}
                aria-controls="dashboard-sidebar-drawer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-ink/25 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 lg:hidden"
              >
                <MenuIcon />
              </button>
              <Logo
                href="/dashboard"
                ariaLabel="Kiroku, ke ringkasan"
                markClassName="h-8 w-8"
                textClassName="text-[1.15rem]"
              />
              <span className="hidden h-4 w-px bg-line sm:block" />
              <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-ink-faint lg:inline">
                Ruang kerja
              </span>
            </div>

            <div className="flex items-center gap-2">
              <ThemeMenu />
              <Link
                href="/dashboard/profil"
                title="Buka profil"
                className="flex items-center gap-2.5 rounded-full border border-line bg-paper py-1 pl-1 pr-2.5 transition hover:border-ink/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:pr-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xs text-cream">
                  {initial}
                </span>
                <span className="hidden max-w-[140px] truncate text-xs font-medium text-ink lg:block">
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
        </header>

        {error && (
          <div className="dashboard-container mt-4 px-5 sm:px-8 lg:px-10">
            <div
              role="alert"
              className="flex items-start justify-between gap-4 rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm leading-relaxed text-danger-text"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={clearError}
                aria-label="Tutup pesan kesalahan"
                className="shrink-0 rounded p-0.5 transition hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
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

        <footer className="dashboard-container flex items-center justify-between border-t border-line px-5 py-5 text-xs text-ink-faint sm:px-8 lg:px-10">
          <p>Catat, kerjakan, centang.</p>
          <p>Kiroku</p>
        </footer>
      </div>

      <Toast toast={toast} onAction={runToastAction} />
      <OverdueAlert />
    </div>
  );
}
