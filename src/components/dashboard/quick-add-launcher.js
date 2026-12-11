'use client';

import { useId, useState } from 'react';
import DrawerShell from './drawer-shell';
import QuickAdd from './quick-add';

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

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="m4.5 4.5 7 7m0-7-7 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function QuickAddLauncher() {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="group flex w-full items-center gap-3.5 rounded-[22px] border border-line/90 bg-gradient-to-b from-paper via-paper to-cream/35 px-4 py-3.5 text-left shadow-[0_20px_50px_-44px_rgba(43,36,51,0.6)] transition hover:border-lilac-300/80 hover:shadow-[0_24px_58px_-44px_rgba(119,85,159,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:px-5"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-mint-700 ring-1 ring-mint-200/70">
          <PlusIcon />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
            Tugas baru
          </span>
          <span className="mt-0.5 block truncate text-sm font-medium text-ink">
            Apa yang mau dibereskan?
          </span>
        </span>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line/80 bg-paper text-ink-faint transition group-hover:border-lilac-200 group-hover:text-lilac-600">
          <ArrowIcon />
        </span>
      </button>

      <DrawerShell
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={titleId}
        describedBy={descriptionId}
        initialFocusSelector="#quick-add-title"
      >
        <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line sm:hidden" />

        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line/80 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-lilac-600">
              <span className="h-px w-6 bg-lilac-400" />
              Ruang tugas
            </p>
            <h2
              id={titleId}
              className="mt-1.5 font-display text-2xl leading-tight text-ink"
            >
              Tugas baru
            </h2>
            <p id={descriptionId} className="mt-1 max-w-sm text-[11px] leading-relaxed text-ink-faint">
              Isi intinya dulu; detail bisa menyusul. Draft tetap tersimpan saat panel ditutup.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup form tugas baru"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="p-5 sm:p-6">
            <QuickAdd embedded onCreated={() => setOpen(false)} />
          </div>
        </div>
      </DrawerShell>
    </>
  );
}
