'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function ModalShell({ open, onClose, labelledBy, describedBy, children }) {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-center justify-center px-4 py-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className="animate-rise relative z-10 max-h-[calc(100vh-3rem)] w-full max-w-md overflow-y-auto rounded-[24px] border border-line bg-paper shadow-[0_30px_90px_-35px_rgba(43,36,51,0.65)]"
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
