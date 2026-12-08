'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import { useSession } from '@/lib/session';

const links = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#kalender', label: 'Kalender' },
  { href: '#wawasan', label: 'Wawasan' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#faq', label: 'FAQ' },
];

export default function Navbar() {
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-cream transition-colors duration-300 ${
        scrolled || open ? 'border-line' : 'border-transparent'
      }`}
    >
      <div className="landing-container flex h-16 items-center justify-between gap-4 px-5 sm:px-8 lg:h-20">
        <Logo markClassName="h-8 w-8 lg:h-9 lg:w-9" textClassName="text-[1.15rem] lg:text-[1.35rem]" />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-5 md:flex lg:gap-7">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink focus:outline-none focus-visible:text-ink lg:text-sm"
            >
              {link.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-lilac-400 transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {loggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-mint-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-mint-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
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
                className="rounded-full px-3.5 py-2.5 text-sm font-semibold text-ink-soft transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-mint-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-mint-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition hover:bg-lilac-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 md:hidden"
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
      </div>

      {open && (
        <div id="menu-mobile" className="border-t border-line bg-cream px-5 pb-6 pt-4 md:hidden">
          <nav aria-label="Navigasi mobile" className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-line/70 py-3 text-[15px] font-medium text-ink-soft transition-colors hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-2.5">
            {loggedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-mint-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-mint-500"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center rounded-full bg-mint-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-mint-500"
                >
                  Daftar
                </Link>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink transition hover:bg-lilac-50"
                >
                  Masuk
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
