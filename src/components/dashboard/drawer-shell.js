'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export default function DrawerShell({
  open,
  onClose,
  labelledBy,
  describedBy,
  initialFocusSelector,
  children,
}) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open || !mounted) return undefined;

    previousFocusRef.current = document.activeElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      const target = initialFocusSelector
        ? panelRef.current?.querySelector(initialFocusSelector)
        : null;

      if (target instanceof HTMLElement) {
        target.focus();
      } else {
        const focusable = panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusable?.length) focusable[0].focus();
        else panelRef.current?.focus();
      }
    });

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR) || []
      ).filter((element) => element.getClientRects().length > 0);

      if (!focusable.length) {
        event.preventDefault();
        panelRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);

      if (
        previousFocusRef.current instanceof HTMLElement &&
        document.contains(previousFocusRef.current)
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [initialFocusSelector, mounted, open]);

  if (!mounted) return null;

  return createPortal(
    <div
      aria-hidden={open ? undefined : true}
      className={`fixed inset-0 z-[95] ${open ? '' : 'pointer-events-none'}`}
    >
      <div
        data-drawer-backdrop
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        inert={open ? undefined : true}
        tabIndex={-1}
        className={`absolute flex flex-col overflow-hidden border border-line bg-paper shadow-[0_30px_90px_-35px_rgba(43,36,51,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? 'translate-y-0 sm:translate-x-0'
            : 'translate-y-full sm:translate-y-0 sm:translate-x-full'
        } inset-x-0 bottom-0 max-h-[calc(100dvh-1rem)] rounded-t-[28px] border-b-0 sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:w-[min(100vw,32rem)] sm:rounded-l-[28px] sm:rounded-tr-none sm:border-y-0 sm:border-r-0`}
      >
        {children}
      </section>
    </div>,
    document.body
  );
}
