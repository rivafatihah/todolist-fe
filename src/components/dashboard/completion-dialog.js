'use client';

import { useId, useState } from 'react';
import {
  combineDateAndTimeToIso,
  formatScheduleRange,
  getLocalDateTimeParts,
  getScheduleEndAt,
  getScheduleValidationMessage,
  normalizeScheduleEntry,
} from '@/lib/calendar';
import ModalShell from './modal-shell';

const fieldClass =
  'block w-full min-w-0 rounded-xl border border-line bg-cream/50 px-3 py-2 text-xs text-ink transition focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60';

function formatRemaining(ms) {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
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

function sameSchedule(left, right) {
  const a = normalizeScheduleEntry(left);
  const b = normalizeScheduleEntry(right);

  if (!a && !b) return true;
  if (!a || !b) return false;

  return (
    a.startDate === b.startDate &&
    a.startTime === b.startTime &&
    a.endDate === b.endDate &&
    a.endTime === b.endTime
  );
}

export default function CompletionDialog({
  open,
  kind = 'task',
  title,
  description,
  schedule,
  completedAt,
  confirmLabel,
  onConfirm,
  onCancel,
  validateSchedule,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const prefix = useId();
  const initialSchedule = normalizeScheduleEntry(schedule);
  const initialParts = getLocalDateTimeParts(completedAt || new Date().toISOString());
  const [completedDate, setCompletedDate] = useState(initialParts.date);
  const [completedTime, setCompletedTime] = useState(initialParts.time);
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [startDate, setStartDate] = useState(initialSchedule?.startDate || '');
  const [startTime, setStartTime] = useState(initialSchedule?.startTime || '');
  const [endDate, setEndDate] = useState(initialSchedule?.endDate || '');
  const [endTime, setEndTime] = useState(initialSchedule?.endTime || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const editedSchedule = editingSchedule
    ? startDate
      ? normalizeScheduleEntry({
          startDate,
          startTime,
          endDate: endDate || startDate,
          endTime,
        })
      : null
    : initialSchedule;
  const completionIso = combineDateAndTimeToIso(completedDate, completedTime);
  const endMoment = getScheduleEndAt(editedSchedule);
  const completionMoment = completionIso ? new Date(completionIso) : null;
  const scheduleValidation = editingSchedule
    ? getScheduleValidationMessage({
        startDate,
        startTime,
        endDate: endDate || startDate,
        endTime,
      })
    : '';

  let timingMessage = '';
  let timingTone = 'neutral';

  if (completionMoment && endMoment) {
    const diff = endMoment.getTime() - completionMoment.getTime();

    if (diff >= 0) {
      timingMessage = `Dicentang sebelum tenggat · sisa ${formatRemaining(diff)}`;
      timingTone = 'early';
    } else {
      timingMessage = `Dicentang setelah tenggat · terlambat ${formatRemaining(-diff)}`;
      timingTone = 'late';
    }
  } else if (completionMoment && !endMoment) {
    timingMessage = 'Belum ada jadwal; waktu selesai tetap dicatat.';
  }

  function resetScheduleFields() {
    setStartDate(initialSchedule?.startDate || '');
    setStartTime(initialSchedule?.startTime || '');
    setEndDate(initialSchedule?.endDate || '');
    setEndTime(initialSchedule?.endTime || '');
    setError('');
  }

  function handleScheduleStartDate(value) {
    setStartDate(value);
    if (value && (!endDate || endDate < value)) setEndDate(value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (editingSchedule) {
      if (startDate && scheduleValidation) {
        setError(scheduleValidation);
        return;
      }

      if (!endDate && startDate) setEndDate(startDate);
    }

    if (!completionIso || !completionMoment) {
      setError('Tanggal dan jam selesai wajib diisi.');
      return;
    }

    if (completionMoment.getTime() > new Date().getTime() + 60000) {
      setError('Waktu selesai tidak boleh di masa depan.');
      return;
    }

    const scheduleChanged =
      editingSchedule && !sameSchedule(editedSchedule, initialSchedule);

    if (validateSchedule) {
      const message = await validateSchedule(editedSchedule, { scheduleChanged });
      if (message) {
        setError(message);
        return;
      }
    }

    setSaving(true);
    setError('');

    try {
      const result = await onConfirm?.({
        completedAt: completionIso,
        schedule: editedSchedule,
        scheduleChanged,
      });

      if (result === false) {
        setError('Gagal menyimpan penyelesaian.');
      } else if (result && result.ok === false) {
        setError(result.error || 'Gagal menyimpan penyelesaian.');
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan penyelesaian.');
    } finally {
      setSaving(false);
    }
  }

  const timingClass =
    timingTone === 'early'
      ? 'border-mint-200 bg-mint-50 text-mint-700'
      : timingTone === 'late'
        ? 'border-danger-border bg-danger-surface text-danger-text'
        : 'border-line bg-cream/60 text-ink-soft';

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
              d="M5.2 8.2 7 10l3.6-3.8"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </span>

        <h2 id={titleId} className="mt-4 font-display text-xl leading-tight text-ink">
          {title || (kind === 'task' ? 'Tandai tugas ini selesai?' : 'Tandai materi ini selesai?')}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-ink-soft">
          {description ||
            (kind === 'task'
              ? 'Pastikan tugas ini benar-benar sudah selesai. Setelah dikonfirmasi, tugas akan dikunci.'
              : 'Pastikan materi ini benar-benar sudah selesai. Materi masih bisa dibuka kembali selama tugas belum selesai.')}
        </p>

        <div className="mt-4 rounded-2xl border border-line bg-cream/45 p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">
                Tenggat
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-ink">
                {formatScheduleRange(editedSchedule)}
              </p>
            </div>
            {!editingSchedule ? (
              <button
                type="button"
                onClick={() => {
                  setEditingSchedule(true);
                  setError('');
                }}
                disabled={saving}
                className="shrink-0 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Ubah jadwal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingSchedule(false);
                  resetScheduleFields();
                }}
                disabled={saving}
                className="shrink-0 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Batal ubah
              </button>
            )}
          </div>

          {editingSchedule && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                  Tanggal mulai
                </span>
                <input
                  id={`${prefix}-start-date`}
                  type="date"
                  value={startDate}
                  onChange={(event) => handleScheduleStartDate(event.target.value)}
                  disabled={saving}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                  Jam mulai
                </span>
                <input
                  type="time"
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                  disabled={saving || !startDate}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                  Tanggal selesai
                </span>
                <input
                  type="date"
                  min={startDate || undefined}
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  disabled={saving || !startDate}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                  Jam selesai
                </span>
                <input
                  type="time"
                  min={endDate === startDate && startTime ? startTime : undefined}
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                  disabled={saving || !startDate}
                  className={`${fieldClass} mt-1`}
                />
              </label>
            </div>
          )}

          <div className="mt-3 grid gap-2.5 border-t border-line/70 pt-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-lilac-600">
                Selesai pada — tanggal
              </span>
              <input
                type="date"
                value={completedDate}
                onChange={(event) => setCompletedDate(event.target.value)}
                disabled={saving}
                className={`${fieldClass} mt-1`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-lilac-600">
                Selesai pada — jam
              </span>
              <input
                type="time"
                value={completedTime}
                onChange={(event) => setCompletedTime(event.target.value)}
                disabled={saving}
                className={`${fieldClass} mt-1`}
              />
            </label>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-faint">
            Otomatis terisi waktu centang. Kamu boleh mengoreksinya sebelum konfirmasi.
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
              : confirmLabel || (kind === 'task' ? 'Tandai selesai' : 'Selesaikan materi')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
