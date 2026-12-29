'use client';

import { useId, useState } from 'react';
import {
  dateKey,
  formatCompletionDateTime,
  formatFullDate,
  formatTimeLabel,
  getLocalDateTimeParts,
  getScheduleStartAt,
  normalizeScheduleEntry,
} from '@/lib/calendar';
import ModalShell from './modal-shell';

const actualFieldClass =
  'block w-full min-w-0 rounded-xl border border-line bg-cream/70 px-3 py-2 text-xs font-medium text-ink-soft outline-none';

function formatDuration(ms) {
  const totalMinutes = Math.max(1, Math.round(ms / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days} hari${hours > 0 ? ` ${hours} jam` : ''}`;
  }

  if (hours > 0) {
    return `${hours} jam${minutes > 0 ? ` ${minutes} menit` : ''}`;
  }

  return `${minutes} menit`;
}

export default function ActualStartDialog({
  open,
  kind = 'task',
  title,
  description,
  schedule,
  startedAt,
  confirmLabel,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const planned = normalizeScheduleEntry(schedule);
  const actualIso = startedAt || new Date().toISOString();
  const actualMoment = new Date(actualIso);
  const parts = getLocalDateTimeParts(actualIso);
  const actualLabel = formatCompletionDateTime(actualIso);
  const plannedLabel = planned
    ? `${formatFullDate(planned.startDate)}${
        planned.startTime ? ` · ${formatTimeLabel(planned.startTime)}` : ''
      }`
    : 'Belum dijadwalkan';

  let timingMessage = '';
  let timingTone = 'neutral';

  if (planned && !Number.isNaN(actualMoment.getTime())) {
    const plannedMoment = getScheduleStartAt(planned);

    if (plannedMoment) {
      const diff = actualMoment.getTime() - plannedMoment.getTime();

      if (Math.abs(diff) < 60000) {
        timingMessage = 'Waktu mulai sesuai dengan jadwal rencana.';
      } else if (diff < 0) {
        timingMessage = `Lebih awal ${formatDuration(-diff)} dari jadwal rencana.`;
        timingTone = 'early';
      } else {
        timingMessage = `Terlambat ${formatDuration(diff)} dari jadwal rencana.`;
        timingTone = 'late';
      }
    } else {
      const actualDate = dateKey(actualMoment);

      if (actualDate === planned.startDate) {
        timingMessage = 'Tanggal mulai sesuai dengan jadwal rencana.';
      } else if (actualDate < planned.startDate) {
        timingMessage = 'Dimulai lebih awal dari tanggal jadwal rencana.';
        timingTone = 'early';
      } else {
        timingMessage = 'Dimulai setelah tanggal jadwal rencana.';
        timingTone = 'late';
      }
    }
  } else {
    timingMessage = 'Belum ada jadwal mulai; waktu mulai aktual tetap dicatat.';
  }

  const timingClass =
    timingTone === 'early'
      ? 'border-mint-200 bg-mint-50 text-mint-700'
      : timingTone === 'late'
        ? 'border-danger-border bg-danger-surface text-danger-text'
        : 'border-line bg-cream/60 text-ink-soft';

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError('');

    try {
      const result = await onConfirm?.(actualIso);

      if (result === false) {
        setError('Gagal memulai pengerjaan.');
      } else if (result && result.ok === false) {
        setError(result.error || 'Gagal memulai pengerjaan.');
      }
    } catch (err) {
      setError(err.message || 'Gagal memulai pengerjaan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      open={open}
      onClose={saving ? undefined : onCancel}
      labelledBy={titleId}
      describedBy={descriptionId}
      panelClassName="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            kind === 'task'
              ? 'bg-mint-100 text-mint-700'
              : 'bg-lilac-100 text-lilac-600'
          }`}
        >
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M6 4.5v7l5.5-3.5L6 4.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </span>

        <h2 id={titleId} className="mt-4 font-display text-xl leading-tight text-ink">
          {title || (kind === 'task' ? 'Mulai mengerjakan tugas ini?' : 'Mulai mengerjakan materi ini?')}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-ink-soft">
          {description ||
            (kind === 'task'
              ? 'Tugas akan ditandai sedang dikerjakan dan waktu mulai aktual dicatat sekarang.'
              : 'Materi akan ditandai sedang dikerjakan dan waktu mulai aktual dicatat sekarang.')}
        </p>

        <div className="mt-4 rounded-2xl border border-line bg-cream/45 p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">
                Jadwal mulai rencana
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-ink">
                {plannedLabel}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 border-t border-line/70 pt-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-lilac-600">
                Mulai aktual — tanggal
              </span>
              <input
                type="date"
                value={parts.date}
                disabled
                readOnly
                className={`${actualFieldClass} mt-1`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-lilac-600">
                Mulai aktual — jam
              </span>
              <input
                type="time"
                value={parts.time}
                disabled
                readOnly
                className={`${actualFieldClass} mt-1`}
              />
            </label>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-faint">
            Terisi otomatis waktu sekarang ({actualLabel}) dan tidak dapat diubah.
          </p>
        </div>

        {timingMessage && (
          <p
            className={`mt-3 rounded-xl border px-3 py-2 text-xs font-medium leading-relaxed ${timingClass}`}
          >
            {timingMessage}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-danger-border bg-danger-surface px-3 py-2 text-xs font-medium leading-relaxed text-danger-text"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? 'Menyimpan...'
              : confirmLabel || (kind === 'task' ? 'Mulai tugas' : 'Mulai materi')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
