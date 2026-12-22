'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ModalShell from './modal-shell';

const CONFIRM_WORD = 'HAPUS';

export default function DeleteAccountDialog({
  open,
  email = '',
  deleting = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const inputRef = useRef(null);
  const [phrase, setPhrase] = useState('');

  useEffect(() => {
    if (!open) return undefined;

    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  const matches = phrase.trim().toUpperCase() === CONFIRM_WORD;

  function handleClose() {
    if (deleting) return;
    setPhrase('');
    onCancel?.();
  }

  return (
    <ModalShell
      open={open}
      onClose={handleClose}
      labelledBy={titleId}
      describedBy={descriptionId}
    >
      <div className="p-5 sm:p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-danger-soft text-danger-text">
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M8 4.2v4.4M8 11.4v.2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </span>

        <h2 id={titleId} className="mt-4 font-display text-xl leading-tight text-ink">
          Hapus akun permanen?
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-ink-soft">
          Semua tugas{email ? <> untuk <span className="font-semibold text-ink">{email}</span></> : ''}{' '}
          akan dihapus dari server. Jadwal dan nama tampilan di perangkat ini ikut
          dibersihkan. Tindakan ini tidak bisa dibatalkan.
        </p>

        <div className="mt-4 rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-xs leading-relaxed text-danger-text">
          Ketik{' '}
          <span className="rounded bg-danger-soft px-1.5 py-0.5 font-mono text-xs font-bold tracking-[0.12em]">
            {CONFIRM_WORD}
          </span>{' '}
          di kolom bawah untuk mengaktifkan tombol hapus.
        </div>

        <label
          htmlFor={inputId}
          className="mt-4 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint"
        >
          Konfirmasi
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={phrase}
          onChange={(event) => setPhrase(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && matches && !deleting) {
              event.preventDefault();
              onConfirm?.();
            }
          }}
          disabled={deleting}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={CONFIRM_WORD}
          aria-invalid={phrase.length > 0 && !matches}
          className="mt-1.5 w-full rounded-xl border border-line bg-cream/50 px-4 py-3 font-mono text-sm uppercase tracking-[0.12em] text-ink placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-faint transition focus:border-danger focus:outline-none focus:ring-2 focus:ring-danger disabled:cursor-not-allowed disabled:opacity-60"
        />

        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-danger-text">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={deleting}
            className="rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!matches || deleting}
            className="rounded-full bg-danger px-4 py-2.5 text-xs font-semibold text-on-danger transition hover:bg-danger-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint"
          >
            {deleting ? 'Menghapus akun...' : 'Hapus akun permanen'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
