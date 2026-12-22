'use client';

import { useId } from 'react';
import ModalShell from './modal-shell';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Ya, lanjutkan',
  cancelLabel = 'Batal',
  tone = 'default',
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const danger = tone === 'danger';

  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
    >
      <div className="p-5 sm:p-6">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            danger ? 'bg-danger-soft text-danger-text' : 'bg-lilac-100 text-lilac-600'
          }`}
        >
          {danger ? (
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M8 4.2v4.4M8 11.4v.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M5.6 8.3 7.4 10l3.2-3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          )}
        </span>

        <h2 id={titleId} className="mt-4 font-display text-xl leading-tight text-ink">
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-ink-soft">
            {description}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-full px-4 py-2.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
              danger
                ? 'bg-danger text-on-danger hover:bg-danger-hover focus-visible:ring-danger'
                : 'bg-ink text-cream hover:bg-lilac-600 focus-visible:ring-lilac-400'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
