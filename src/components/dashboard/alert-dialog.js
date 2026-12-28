'use client';

import { useId } from 'react';
import ModalShell from './modal-shell';

export default function AlertDialog({
  open,
  title,
  description,
  closeLabel = 'Mengerti',
  onClose,
}) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
    >
      <div className="p-5 sm:p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-danger-soft text-danger-text">
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M8 4.2v4.4M8 11.4v.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </span>

        <h2 id={titleId} className="mt-4 font-display text-xl leading-tight text-ink">
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-ink-soft">
            {description}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="rounded-full bg-danger px-4 py-2.5 text-xs font-semibold text-on-danger transition hover:bg-danger-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
