'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import ThemeMenu from '@/components/theme/theme-menu';
import { useSession } from '@/lib/session';

const links = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#kalender', label: 'Kalender' },
  { href: '#wawasan', label: 'Wawasan' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#faq', label: 'FAQ' },
];

const mobileLinks = [{ href: '#tentang', label: 'Tentang' }, ...links];

export default function Navbar() {
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 32);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const loggedIn = Boolean(session);
  const compact = scrolled || open;

  return (
    <header
      className={`sticky top-0 z-50 h-[68px] border-b transition-colors duration-300 motion-reduce:transition-none lg:h-[84px] ${
        compact
          ? 'pointer-events-none border-transparent bg-transparent'
          : 'border-line/70 bg-hero-cream/95 backdrop-blur-sm'
      }`}
    >
      <div
        className={`flex h-full items-start transition-[padding] duration-300 ease-out motion-reduce:transition-none ${
          compact ? 'px-3 pt-2.5 sm:px-4 lg:px-6 lg:pt-3' : 'px-0 pt-0'
        }`}
      >
        <div
          className={`pointer-events-auto relative mx-auto flex w-full items-center justify-between transition-all duration-300 ease-out motion-reduce:transition-none ${
            compact
              ? 'floating-pill h-12 gap-2 rounded-full border border-line bg-paper/90 px-3 backdrop-blur-xl sm:px-4 lg:h-14'
              : 'h-full gap-3 rounded-none border-0 bg-transparent px-5 sm:px-8'
          }`}
          style={{ maxWidth: compact ? '960px' : 'clamp(1152px, 82vw, 1600px)' }}
        >
          <Logo
            onClick={() => setOpen(false)}
            markClassName={compact ? 'h-7 w-7 lg:h-8 lg:w-8' : 'h-8 w-8 lg:h-9 lg:w-9'}
            textClassName={compact ? 'text-[1.05rem] lg:text-[1.2rem]' : 'text-[1.15rem] lg:text-[1.35rem]'}
          />

          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`rounded-full text-sm font-medium text-ink-soft transition-colors hover:bg-ink/[0.05] hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                  compact ? 'px-2.5 py-1.5' : 'px-3 py-2 xl:px-3.5'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className={`hidden items-center lg:flex ${compact ? 'gap-0.5 xl:gap-1' : 'gap-1 xl:gap-1.5'}`}>
            <ThemeMenu />
            {loggedIn ? (
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-2 rounded-full bg-primary text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                  compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
                }`}
              >
                Buka Dashboard
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`rounded-full text-sm font-semibold text-ink-soft transition-colors hover:bg-ink/[0.05] hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                    compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
                  }`}
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className={`rounded-full bg-primary text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                    compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
                  }`}
                >
                  Daftar
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            className={`inline-flex items-center justify-center rounded-full border border-line bg-paper/70 text-ink transition-all duration-300 ease-out hover:bg-ink/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 motion-reduce:transition-none lg:hidden ${
              compact ? 'h-9 w-9' : 'h-10 w-10'
            }`}
          >
            <span className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-0.5 h-[1.8px] w-5 rounded bg-current transition-transform duration-300 ${
                  open ? 'translate-y-[6px] rotate-45' : ''
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-[1.8px] w-5 rounded bg-current transition-opacity duration-200 ${
                  open ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`absolute left-0 top-[13px] h-[1.8px] w-5 rounded bg-current transition-transform duration-300 ${
                  open ? '-translate-y-[6px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>

          {open && (
            <div
              id="menu-mobile"
              className="floating-pill pointer-events-auto absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-[1.75rem] border border-line bg-paper/95 backdrop-blur-xl lg:hidden"
            >
              <div className="max-h-[calc(100dvh-6.5rem)] overflow-y-auto p-3">
                <nav aria-label="Navigasi mobile" className="flex flex-col gap-0.5">
                  {mobileLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="rounded-2xl px-4 py-3 text-base font-medium text-ink-soft transition-colors hover:bg-ink/[0.05] hover:text-ink"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>

                <div className="mt-2 flex items-center justify-between gap-4 border-t border-line/70 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">Tema tampilan</p>
                    <p className="text-xs text-ink-faint">Ikuti sistem atau pilih sendiri.</p>
                  </div>
                  <ThemeMenu />
                </div>

                <div className="mt-2 flex flex-col gap-2 border-t border-line/70 px-1 pt-4">
                  {loggedIn ? (
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
                    >
                      Buka Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
                      >
                        Daftar
                      </Link>
                      <Link
                        href="/login"
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink transition hover:bg-ink/[0.05]"
                      >
                        Masuk
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
