'use client';

import { useState } from 'react';

const inputClass =
  'w-full rounded-xl border border-line bg-cream/50 px-4 py-3 pr-11 text-sm text-ink placeholder:text-ink-faint transition focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200';

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete = 'new-password',
  placeholder = '',
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint"
      >
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={
            visible
              ? `Sembunyikan ${label.toLowerCase()}`
              : `Tampilkan ${label.toLowerCase()}`
          }
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint transition hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
        >
          {!visible ? (
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="m3.5 3.5 13 13M8.4 5.7A8.7 8.7 0 0 1 10 5.5c4.9 0 7.5 4.5 7.5 4.5a12.6 12.6 0 0 1-2.3 2.8M6 7.2A12.6 12.6 0 0 0 2.5 10s2.6 4.5 7.5 4.5c.9 0 1.7-.2 2.4-.4M8.5 8.6a2.2 2.2 0 0 0 3 3"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="M2.5 10s2.6-4.5 7.5-4.5 7.5 4.5 7.5 4.5-2.6 4.5-7.5 4.5S2.5 10 2.5 10Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
