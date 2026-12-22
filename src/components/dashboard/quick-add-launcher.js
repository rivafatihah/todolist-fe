'use client';

import Link from 'next/link';

function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <path
        d="M3.5 8h9M9 4.5 12.5 8 9 11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function QuickAddLauncher() {
  return (
    <Link
      href="/dashboard/tugas/baru"
      aria-label="Tambah tugas baru"
      className="group flex w-full items-center gap-3.5 rounded-[22px] border border-line/90 bg-gradient-to-b from-paper via-paper to-cream/35 px-4 py-3.5 text-left shadow-[0_20px_50px_-44px_rgba(43,36,51,0.6)] transition hover:border-lilac-300/80 hover:shadow-[0_24px_58px_-44px_rgba(119,85,159,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:px-5"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-mint-700 ring-1 ring-mint-200/70">
        <PlusIcon />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
          Tambah tugas
        </span>
        <span className="mt-0.5 block truncate text-sm font-medium text-ink">
          Buka form tugas baru
        </span>
      </span>

      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line/80 bg-paper text-ink-faint transition group-hover:border-lilac-200 group-hover:text-lilac-600">
        <ArrowIcon />
      </span>
    </Link>
  );
}
