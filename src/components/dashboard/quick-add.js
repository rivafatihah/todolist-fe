'use client';

import { useState } from 'react';
import { useDashboard } from './dashboard-provider';

const scheduleFieldClass =
  'border-0 bg-transparent p-0 text-[11px] text-ink-soft focus:outline-none focus:ring-0';

const STATUS_OPTIONS = [
  { value: 'belum_dikerjakan', label: 'Belum dikerjakan' },
  { value: 'sedang_dikerjakan', label: 'Sedang dikerjakan' },
  { value: 'selesai_dikerjakan', label: 'Selesai dikerjakan' },
];

export default function QuickAdd({ defaultDate = '', onCreated, stacked = false }) {
  const { createTodo } = useDashboard();
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [status, setStatus] = useState('belum_dikerjakan');
  const [startDate, setStartDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState(defaultDate);
  const [endTime, setEndTime] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleStartDateChange(value) {
    setStartDate(value);

    if (value && (!endDate || endDate < value)) {
      setEndDate(value);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const title = judul.trim();
    if (!title || submitting) return;

    const resolvedEndDate = endDate || startDate;

    if (startDate && resolvedEndDate < startDate) {
      setFormError('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      return;
    }

    if (
      startDate &&
      resolvedEndDate === startDate &&
      startTime &&
      endTime &&
      endTime <= startTime
    ) {
      setFormError('Jam selesai harus setelah jam mulai.');
      return;
    }

    const cleanStartDate = startDate || null;
    const cleanEndDate = startDate ? resolvedEndDate || null : null;
    const cleanStartTime = startDate ? startTime || null : null;
    const cleanEndTime = startDate ? endTime || null : null;
    const cleanDescription = deskripsi.trim() || null;

    setFormError('');
    setSubmitting(true);
    const created = await createTodo({
      judul: title,
      deskripsi: cleanDescription,
      status,
      tanggal_mulai: cleanStartDate,
      tanggal_selesai: cleanEndDate,
      jam_mulai: cleanStartTime,
      jam_selesai: cleanEndTime,
      is_done: status === 'selesai_dikerjakan',
      startDate: cleanStartDate || '',
      startTime: cleanStartTime || '',
      endDate: cleanEndDate || '',
      endTime: cleanEndTime || '',
    });
    setSubmitting(false);

    if (created) {
      setJudul('');
      setDeskripsi('');
      setStatus('belum_dikerjakan');
      setStartDate(defaultDate);
      setStartTime('');
      setEndDate(defaultDate);
      setEndTime('');
      setFormError('');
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
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <label htmlFor="quick-add-description" className="sr-only">
                    Deskripsi tugas
                  </label>
                  <input
                    id="quick-add-description"
                    type="text"
                    value={deskripsi}
                    onChange={(event) => setDeskripsi(event.target.value)}
                    placeholder="Catatan tambahan (opsional)"
                    className="w-full min-w-0 border-0 bg-transparent p-0 text-xs text-ink-soft placeholder:text-ink-faint/80 focus:outline-none focus:ring-0"
                  />
                </div>

                <label className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[10px] font-medium text-ink-soft">
                  <span className="text-ink-faint">Status</span>
                  <select
                    id="quick-add-status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="border-0 bg-transparent p-0 pr-3 text-[10px] font-semibold text-ink focus:outline-none focus:ring-0"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                Jadwal (opsional)
              </p>

              <div className={`mt-1 grid gap-2 ${stacked ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
                <div className="rounded-xl border border-line bg-cream/60 px-2.5 py-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-lilac-600">
                    Mulai
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-lilac-600" fill="none" aria-hidden="true">
                      <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <label htmlFor="quick-add-start-date" className="sr-only">
                      Tanggal mulai
                    </label>
                    <input
                      id="quick-add-start-date"
                      type="date"
                      value={startDate}
                      onChange={(event) => handleStartDateChange(event.target.value)}
                      className={`${scheduleFieldClass} min-w-0 flex-1`}
                    />
                    <label htmlFor="quick-add-start-time" className="sr-only">
                      Jam mulai
                    </label>
                    <input
                      id="quick-add-start-time"
                      type="time"
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                      disabled={!startDate}
                      className={`${scheduleFieldClass} w-[6.4rem] shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-cream/60 px-2.5 py-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-lilac-600">
                    Selesai
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-lilac-600" fill="none" aria-hidden="true">
                      <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <label htmlFor="quick-add-end-date" className="sr-only">
                      Tanggal selesai
                    </label>
                    <input
                      id="quick-add-end-date"
                      type="date"
                      min={startDate || undefined}
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      disabled={!startDate}
                      className={`${scheduleFieldClass} min-w-0 flex-1 disabled:cursor-not-allowed disabled:opacity-50`}
                    />
                    <label htmlFor="quick-add-end-time" className="sr-only">
                      Jam selesai
                    </label>
                    <input
                      id="quick-add-end-time"
                      type="time"
                      min={endDate === startDate && startTime ? startTime : undefined}
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
                      disabled={!startDate}
                      className={`${scheduleFieldClass} w-[6.4rem] shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
                    />
                  </div>
                </div>
              </div>

              {formError ? (
                <p role="alert" className="mt-1.5 text-[10px] font-medium text-rose-600">
                  {formError}
                </p>
              ) : (
                <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint">
                  {startDate
                    ? 'Jam boleh dikosongkan. Tanggal selesai mengikuti tanggal mulai bila tidak diubah.'
                    : 'Tanpa tanggal, tugas memakai tanggal dibuat.'}
                </p>
              )}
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