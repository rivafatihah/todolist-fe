'use client';

import { useState } from 'react';
import { useDashboard } from './dashboard-provider';

export default function QuickAdd({ defaultDate = '', onCreated, stacked = false }) {
  const { createTodo } = useDashboard();
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [tanggal, setTanggal] = useState(defaultDate);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const title = judul.trim();
    if (!title || submitting) return;

    setSubmitting(true);
    const created = await createTodo({ judul: title, deskripsi, tanggal });
    setSubmitting(false);

    if (created) {
      setJudul('');
      setDeskripsi('');
      setTanggal(defaultDate);
      onCreated?.(created);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[22px] border border-line bg-paper p-4 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)] sm:p-5"
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-6 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint-100 text-mint-700">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>

        <div className="min-w-0 flex-1">
          <label
            htmlFor="quick-add-title"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint"
          >
            Tugas baru
          </label>
          <input
            id="quick-add-title"
            type="text"
            required
            maxLength={255}
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Apa yang mau dibereskan?"
            className="mt-1 w-full border-0 bg-transparent p-0 text-base font-medium text-ink placeholder:text-ink-faint/80 focus:outline-none focus:ring-0"
          />

          <div
            className={`mt-2.5 flex flex-col gap-3 ${
              stacked ? '' : 'lg:flex-row lg:items-end lg:justify-between'
            }`}
          >
            <div
              className={`flex min-w-0 flex-1 flex-col gap-2 ${
                stacked ? '' : 'sm:flex-row sm:items-center'
              }`}
            >
              <label htmlFor="quick-add-description" className="sr-only">
                Deskripsi tugas
              </label>
              <input
                id="quick-add-description"
                type="text"
                value={deskripsi}
                onChange={(event) => setDeskripsi(event.target.value)}
                placeholder="Catatan tambahan (opsional)"
                className="w-full min-w-0 border-0 bg-transparent p-0 text-xs text-ink-soft placeholder:text-ink-faint/80 focus:outline-none focus:ring-0 sm:max-w-[300px]"
              />

              <label className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[11px] font-medium text-ink-soft focus-within:ring-2 focus-within:ring-lilac-300">
                <svg viewBox="0 0 16 16" className="h-3 w-3 text-lilac-600" fill="none" aria-hidden="true">
                  <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                <span className="sr-only">Tanggal tugas</span>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(event) => setTanggal(event.target.value)}
                  className="w-[7.4rem] border-0 bg-transparent p-0 text-[11px] text-ink-soft focus:outline-none"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !judul.trim()}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-mint-700 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-mint-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-faint disabled:ring-1 disabled:ring-inset disabled:ring-line ${
                stacked ? 'w-full' : 'self-end'
              }`}
            >
              {submitting ? 'Menyimpan...' : 'Simpan tugas'}
              {!submitting && (
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                  <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}