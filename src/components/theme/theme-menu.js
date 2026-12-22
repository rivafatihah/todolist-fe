'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTheme } from './theme-provider';

const options = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Sistem' },
];

function ThemeIcon({ theme, className = 'h-4 w-4' }) {
  if (theme === 'light') {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (theme === 'dark') {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
        <path
          d="M13.2 9.7A5.6 5.6 0 0 1 6.3 2.8 5.6 5.6 0 1 0 13.2 9.7Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="3" width="12" height="8.2" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.8 13.6h4.4M8 11.2v2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function ThemeMenu({ align = 'right', menuClassName = '' }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const selected =
      menuRef.current?.querySelector('[role="menuitemradio"][aria-checked="true"]') ||
      menuRef.current?.querySelector('[role="menuitemradio"]');
    selected?.focus();

    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const onMenuKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitemradio"]') || []);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    let next = current;
    if (event.key === 'ArrowDown') next = (current + 1) % items.length;
    if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = items.length - 1;
    items[next]?.focus();
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Pilih tema tampilan"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title="Tema tampilan"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper/70 text-ink-soft transition hover:border-ink/25 hover:bg-paper hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
      >
        <ThemeIcon theme={theme} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Tema tampilan"
          onKeyDown={onMenuKeyDown}
          className={`absolute top-[calc(100%+0.55rem)] z-[60] w-44 rounded-2xl border border-line bg-paper p-1.5 text-ink shadow-[0_20px_50px_-24px_rgba(43,36,51,0.45)] ${
            align === 'left' ? 'left-0' : 'right-0'
          } ${menuClassName}`}
        >
          <p className="px-2.5 pb-1.5 pt-1 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
            Tema
          </p>
          {options.map((option) => {
            const checked = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                onClick={() => {
                  setTheme(option.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                  checked
                    ? 'bg-lilac-50 text-ink'
                    : 'text-ink-soft hover:bg-lilac-50/70 hover:text-ink'
                }`}
              >
                <ThemeIcon theme={option.value} className="h-4 w-4 shrink-0" />
                <span className="flex-1">{option.label}</span>
                {checked && (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-lilac-600" fill="none" aria-hidden="true">
                    <path d="m3.2 8.4 3 3 6.6-6.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
