'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import {
  formatCompletionDateTime,
  formatCompletionTime,
  formatFullDate,
  formatRelativeDate,
  formatTimeLabel,
  getCreatedDateKey,
  getScheduleValidationMessage,
  getTodoCompletedAt,
  getTodoEndKey,
  getTodoSchedule,
  getTodoStartKey,
  getTodoStartedAt,
  isTodoOverdue,
  normalizeScheduleEntry,
} from '@/lib/calendar';
import { findTaskScheduleConflict } from '@/lib/schedule-guard';
import { STATUS_META, TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import ActualStartDialog from './actual-start-dialog';
import CompletionDialog from './completion-dialog';
import ConfirmDialog from './confirm-dialog';
import { useDashboard } from './dashboard-provider';
import { useTaskLibrary } from './task-library-provider';

const fieldClass =
  'block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200';

function CalendarIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function PaperclipIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="m6.2 8.8 3.4-3.4a2 2 0 1 1 2.8 2.8l-4.6 4.6a3 3 0 0 1-4.2-4.2l4.4-4.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path d="M5 3.5v9l7-4.5-7-4.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path d="M5.5 3.5v9M10.5 3.5v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path
        d="m3 11.5-.4 2 2-.4 7.2-7.2-1.6-1.6L3 11.5ZM10.8 3.7l1.5-1.5 1.5 1.5-1.5 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path
        d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8h5.6l.7-8M6.5 7v3M9.5 7v3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="m4.5 6 3.5 3.5L11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatusMark({ status }) {
  const meta = STATUS_META[status];

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-medium ${meta.textClass}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.shortLabel}
    </span>
  );
}

function ActionButton({ label, onClick, disabled, tone = 'neutral', compact = false, children }) {
  const toneClass =
    tone === 'danger'
      ? 'text-ink-faint hover:bg-danger-surface hover:text-danger-text'
      : tone === 'accent'
        ? 'text-ink-faint hover:bg-lilac-50 hover:text-lilac-600'
        : 'text-ink-faint hover:bg-lilac-50 hover:text-ink';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`inline-flex ${
        compact ? 'h-6 w-6' : 'h-7 w-7'
      } shrink-0 items-center justify-center rounded-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50 ${toneClass}`}
    >
      {children}
    </button>
  );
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

function scheduleLabel(todo, schedule, includeDate = true) {
  const entry = getTodoSchedule(todo, schedule);

  if (!entry) {
    const createdKey = getCreatedDateKey(todo);
    return createdKey ? `Dibuat ${formatRelativeDate(createdKey).toLowerCase()}` : 'Tanpa jadwal';
  }

  const startKey = getTodoStartKey(todo, schedule);
  const endKey = getTodoEndKey(todo, schedule);
  const startTime = formatTimeLabel(entry.startTime);
  const endTime = formatTimeLabel(entry.endTime);
  const sameDay = startKey === endKey;

  if (sameDay) {
    const timeRange = startTime && endTime ? `${startTime} – ${endTime}` : startTime || endTime;

    if (!includeDate) return timeRange || formatRelativeDate(startKey);
    return timeRange
      ? `${formatRelativeDate(startKey)} · ${timeRange}`
      : formatRelativeDate(startKey);
  }

  const startLabel = includeDate
    ? `${formatRelativeDate(startKey)}${startTime ? ` ${startTime}` : ''}`
    : startTime || formatRelativeDate(startKey);
  const endLabel = `${formatRelativeDate(endKey)}${endTime ? ` ${endTime}` : ''}`;

  return `${startLabel} – ${endLabel}`;
}

export default function TaskItem({
  todo,
  index = 0,
  archive = false,
  compact = false,
  showActions = true,
  timeline = false,
  expandable = false,
  detailFrom = 'tugas',
}) {
  const {
    pendingIds,
    schedule,
    completions,
    starts,
    completeTodo,
    setTodoStatus,
    updateTodo,
    deleteTodo,
    notify,
  } = useDashboard();
  const { getTodoCounts } = useTaskLibrary();
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [startingAt, setStartingAt] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [editJudul, setEditJudul] = useState('');
  const [editDeskripsi, setEditDeskripsi] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [formError, setFormError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const panelId = useId();

  const isPending = pendingIds.includes(todo.id);
  const status = getTodoStatus(todo);
  const done = status === TODO_STATUS.SELESAI;
  const inProgress = status === TODO_STATUS.SEDANG;
  const deferred = status === TODO_STATUS.DITUNDA;
  const entry = getTodoSchedule(todo, schedule);
  const scheduled = Boolean(entry);
  const overdue = !done && isTodoOverdue(todo, schedule);
  const locked = done;
  const libraryCounts = getTodoCounts(todo.id);
  const libraryTotal = libraryCounts.attachments + libraryCounts.materials;
  const detailHref = `/dashboard/tugas/${encodeURIComponent(String(todo.id))}${
    detailFrom === 'ringkasan' ? '?dari=ringkasan' : ''
  }`;
  const hasMaterials = libraryCounts.materials > 0;
  const startedAt = hasMaterials
    ? libraryCounts.startedAt
    : getTodoStartedAt(todo, starts);
  const pendingMaterials = libraryCounts.materialsPending;
  const completionBlocked = !done && pendingMaterials > 0;
  const completedAt = getTodoCompletedAt(todo, completions);
  const timeLabel =
    archive && done
      ? formatCompletionTime(completedAt)
      : formatTimeLabel(entry?.startTime);

  function startEditing() {
    if (isPending || locked) return;

    const current = getTodoSchedule(todo, schedule);

    setExpanded(false);
    setEditJudul(todo.judul);
    setEditDeskripsi(todo.deskripsi || '');
    setEditStartDate(current?.startDate || '');
    setEditStartTime(current?.startTime || '');
    setEditEndDate(current?.endDate || '');
    setEditEndTime(current?.endTime || '');
    setFormError('');
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setEditJudul('');
    setEditDeskripsi('');
    setEditStartDate('');
    setEditStartTime('');
    setEditEndDate('');
    setEditEndTime('');
    setFormError('');
  }

  function handleStartDateChange(value) {
    setEditStartDate(value);

    if (value && (!editEndDate || editEndDate < value)) {
      setEditEndDate(value);
    }
  }

  function buildSchedule() {
    if (!editStartDate) return null;

    return {
      startDate: editStartDate,
      startTime: editStartTime,
      endDate: editEndDate || editStartDate,
      endTime: editEndTime,
    };
  }

  function validateSchedule() {
    return getScheduleValidationMessage({
      startDate: editStartDate,
      startTime: editStartTime,
      endDate: editEndDate || editStartDate,
      endTime: editEndTime,
    });
  }

  async function saveEdit(scheduleOverride) {
    const saved = await updateTodo(todo.id, {
      judul: editJudul.trim(),
      deskripsi: editDeskripsi,
      schedule: scheduleOverride === undefined ? buildSchedule() : scheduleOverride,
    });

    if (saved) cancelEditing();
  }

  async function handleSave(event) {
    event.preventDefault();

    if (isPending || locked) return;

    const title = editJudul.trim();

    if (!title) {
      const message = 'Judul tugas tidak boleh kosong.';
      setFormError(message);
      notify(message, 'error', { force: true });
      return;
    }

    const validation = validateSchedule();

    if (validation) {
      setFormError(validation);
      notify(validation, 'error', { force: true });
      return;
    }

    const nextSchedule = buildSchedule();
    const currentSchedule = getTodoSchedule(todo, schedule);

    if (!sameSchedule(nextSchedule, currentSchedule)) {
      const conflict = await findTaskScheduleConflict(todo.id, nextSchedule);

      if (conflict) {
        setFormError(conflict);
        notify(conflict, 'error', { force: true });
        return;
      }
    }

    setFormError('');

    if (!editStartDate && scheduled) {
      setConfirm('removeSchedule');
      return;
    }

    await saveEdit(nextSchedule);
  }

  async function confirmAction() {
    if (!confirm) return;

    if (confirm === 'delete') {
      setConfirm(null);
      await deleteTodo(todo);
      return;
    }

    if (confirm === 'removeSchedule') {
      setConfirm(null);
      await saveEdit(null);
    }
  }

  function handlePrimaryStatus() {
    if (isPending || hasMaterials) return;

    if (inProgress) {
      setTodoStatus(todo, TODO_STATUS.DITUNDA);
      return;
    }

    if (deferred && startedAt) {
      setTodoStatus(todo, TODO_STATUS.SEDANG);
      return;
    }

    setStartingAt(new Date().toISOString());
  }

  async function handleStartConfirm(actualStartedAt) {
    if (isPending) return false;

    const ok = await setTodoStatus(todo, TODO_STATUS.SEDANG, {
      startedAt: actualStartedAt,
    });

    if (!ok) return false;

    setStartingAt(null);
    return true;
  }

  async function handleCompleteConfirm({ completedAt: nextCompletedAt, schedule: nextSchedule, scheduleChanged }) {
    const ok = await completeTodo(todo, {
      completedAt: nextCompletedAt,
      schedule: scheduleChanged ? nextSchedule : undefined,
    });

    if (!ok) return false;

    setCompleting(false);
    return true;
  }

  const primaryStatusLabel = inProgress
    ? `Tunda pengerjaan "${todo.judul}"`
    : deferred
      ? `Lanjutkan mengerjakan "${todo.judul}"`
      : `Mulai mengerjakan "${todo.judul}"`;

  const titleContent = (
    <>
      <span
        className={`block font-medium leading-snug transition-colors ${
          compact ? 'text-sm' : 'text-base'
        } ${done ? 'text-ink-faint line-through decoration-mint-500/70' : 'text-ink'}`}
      >
        {todo.judul}
      </span>
      {todo.deskripsi && (
        <span
          className={`mt-0.5 block text-xs leading-relaxed transition-colors ${
            done ? 'text-ink-faint line-through decoration-mint-500/70' : 'text-ink-soft'
          } ${compact ? 'line-clamp-1' : 'line-clamp-2'}`}
        >
          {todo.deskripsi}
        </span>
      )}
    </>
  );

  const scheduleRows = [
    {
      label: 'Tanggal mulai',
      value: entry ? formatFullDate(entry.startDate) : '—',
    },
    {
      label: 'Jam mulai',
      value: entry?.startTime ? formatTimeLabel(entry.startTime) : '—',
    },
    {
      label: 'Tanggal selesai',
      value: entry ? formatFullDate(entry.endDate) : '—',
    },
    {
      label: 'Jam selesai',
      value: entry?.endTime ? formatTimeLabel(entry.endTime) : '—',
    },
  ];

  return (
    <li
      className={`task-row group relative flex items-start gap-2.5 transition-opacity sm:gap-3 ${
        archive ? 'border-b border-lilac-200/60 last:border-0' : 'border-b border-line/70 last:border-0'
      } ${compact ? 'py-3' : 'py-3.5'} ${isPending ? 'pointer-events-none opacity-50' : ''}`}
      style={{ animationDelay: `${Math.min(index, 8) * 32}ms` }}
    >
      {timeline && (
        <span
          aria-hidden="true"
          className="absolute -left-[31px] top-6 hidden h-1.5 w-1.5 rounded-full bg-lilac-300 ring-4 ring-cream sm:block"
        />
      )}

      {editing && !locked ? (
        <form
          onSubmit={handleSave}
          noValidate
          className="w-full rounded-xl border border-line bg-paper p-3"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-lilac-100 text-lilac-600">
              <PencilIcon />
            </span>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lilac-600">
              Edit tugas
            </p>
          </div>
          <label
            htmlFor={`edit-judul-${todo.id}`}
            className="mt-3 block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
          >
            Judul
          </label>
          <input
            id={`edit-judul-${todo.id}`}
            type="text"
            required
            maxLength={255}
            value={editJudul}
            onChange={(event) => setEditJudul(event.target.value)}
            className={`${fieldClass} mt-1`}
          />
          <label
            htmlFor={`edit-deskripsi-${todo.id}`}
            className="mt-2 block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
          >
            Catatan (opsional)
          </label>
          <input
            id={`edit-deskripsi-${todo.id}`}
            type="text"
            value={editDeskripsi}
            onChange={(event) => setEditDeskripsi(event.target.value)}
            placeholder="Tambahkan detail singkat"
            className={`${fieldClass} mt-1`}
          />

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.1em] text-ink-faint">
                Tanggal mulai
              </span>
              <input
                type="date"
                value={editStartDate}
                onChange={(event) => handleStartDateChange(event.target.value)}
                className={`${fieldClass} mt-1 min-w-0`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.1em] text-ink-faint">
                Jam mulai
              </span>
              <input
                type="time"
                value={editStartTime}
                onChange={(event) => setEditStartTime(event.target.value)}
                disabled={!editStartDate}
                className={`${fieldClass} mt-1 min-w-0 disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.1em] text-ink-faint">
                Tanggal selesai
              </span>
              <input
                type="date"
                min={editStartDate || undefined}
                disabled={!editStartDate}
                value={editEndDate}
                onChange={(event) => setEditEndDate(event.target.value)}
                className={`${fieldClass} mt-1 min-w-0 disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.1em] text-ink-faint">
                Jam selesai
              </span>
              <input
                type="time"
                min={
                  editEndDate === editStartDate && editStartTime
                    ? editStartTime
                    : undefined
                }
                disabled={!editStartDate}
                value={editEndTime}
                onChange={(event) => setEditEndTime(event.target.value)}
                className={`${fieldClass} mt-1 min-w-0 disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </label>
          </div>

          {formError && (
            <p role="alert" className="mt-2 text-xs font-medium text-danger-text">
              {formError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="max-w-xs text-xs leading-relaxed text-ink-faint">
              Kosongkan tanggal mulai untuk menghapus jadwal. Tanggal dan jam disimpan di perangkat ini.
            </p>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-ink px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? 'Menyimpan...' : 'Simpan'}
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={isPending}
                className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-lilac-50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                Batal
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          {timeline && (
            <span className="hidden w-12 shrink-0 pt-1 text-right text-xs font-semibold tabular-nums text-ink-soft sm:block">
              {timeLabel || '—'}
            </span>
          )}

          <label
            title={
              locked
                ? 'Tugas selesai terkunci dan tidak bisa dibuka kembali.'
                : completionBlocked
                  ? `Selesaikan ${pendingMaterials} materi dulu sebelum menandai tugas selesai.`
                  : undefined
            }
            className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
              locked || completionBlocked ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <input
              type="checkbox"
              checked={done}
              onChange={() => {
                if (isPending || locked || completionBlocked) return;
                setCompleting(true);
              }}
              disabled={isPending || locked || completionBlocked}
              aria-label={
                locked
                  ? `Tugas "${todo.judul}" sudah selesai dan terkunci`
                  : completionBlocked
                    ? `Tugas "${todo.judul}" belum bisa diselesaikan; ${pendingMaterials} materi belum selesai`
                    : `Tandai "${todo.judul}" selesai`
              }
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lilac-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream ${
                done
                  ? 'border-primary bg-primary text-on-primary'
                  : completionBlocked
                    ? 'border-ink/20 bg-paper/60'
                    : 'border-ink/30 bg-paper group-hover:border-ink/50'
              }`}
            >
              {done && (
                <svg viewBox="0 0 16 16" className="task-check h-3 w-3" fill="none">
                  <path
                    d="m3.4 8.3 3 3 6.2-6.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
          </label>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              {expandable ? (
                <button
                  type="button"
                  onClick={() => setExpanded((value) => !value)}
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  aria-label={`${expanded ? 'Tutup' : 'Buka'} detail "${todo.judul}"`}
                  className="min-w-0 flex-1 rounded-md text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  {titleContent}
                </button>
              ) : (
                <div className="min-w-0 flex-1">{titleContent}</div>
              )}

              <div className="flex shrink-0 items-center gap-1">
                {showActions && !expanded && (
                  <>
                    {!done && !expandable && !hasMaterials && (
                      <ActionButton
                        label={primaryStatusLabel}
                        onClick={handlePrimaryStatus}
                        disabled={isPending}
                        tone="accent"
                        compact={compact}
                      >
                        {inProgress ? <PauseIcon /> : <PlayIcon />}
                      </ActionButton>
                    )}
                    {!locked && (
                      <ActionButton
                        label={`Edit "${todo.judul}"`}
                        onClick={startEditing}
                        disabled={isPending}
                        compact={compact}
                      >
                        <PencilIcon />
                      </ActionButton>
                    )}
                    <ActionButton
                      label={`Hapus "${todo.judul}"`}
                      onClick={() => {
                        if (!isPending) setConfirm('delete');
                      }}
                      disabled={isPending}
                      tone="danger"
                      compact={compact}
                    >
                      <TrashIcon />
                    </ActionButton>
                  </>
                )}

                {expandable && (
                  <button
                    type="button"
                    onClick={() => setExpanded((value) => !value)}
                    disabled={isPending}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    aria-label={`${expanded ? 'Tutup' : 'Buka'} detail "${todo.judul}"`}
                    title={`${expanded ? 'Tutup' : 'Buka'} detail tugas`}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50 ${
                      expanded
                        ? 'border-lilac-300 bg-lilac-50 text-lilac-600'
                        : 'border-line bg-paper text-ink-soft hover:border-lilac-300 hover:bg-lilac-50 hover:text-lilac-600'
                    }`}
                  >
                    <span>{expanded ? 'Tutup' : 'Detail'}</span>
                    <ChevronIcon
                      className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-faint">
              <span
                className={`inline-flex items-center gap-1.5 ${overdue ? 'font-medium text-danger-text' : ''}`}
                title={overdue ? 'Jadwal tugas ini sudah lewat' : undefined}
              >
                <CalendarIcon />
                {scheduleLabel(todo, schedule, !timeline)}
              </span>
              <span aria-hidden="true" className="text-ink-faint">·</span>
              <StatusMark status={status} />
              {startedAt && (
                <>
                  <span aria-hidden="true" className="text-ink-faint">·</span>
                  <span>Mulai {formatCompletionDateTime(startedAt)}</span>
                </>
              )}
              <span aria-hidden="true" className="text-ink-faint">·</span>
              <Link
                href={detailHref}
                onClick={(event) => {
                  if (isPending) event.preventDefault();
                }}
                aria-disabled={isPending || undefined}
                tabIndex={isPending ? -1 : undefined}
                title="Materi & lampiran"
                aria-label={`Buka materi dan lampiran "${todo.judul}"`}
                className={`inline-flex items-center gap-1 font-medium text-ink-faint transition hover:text-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                  isPending ? 'pointer-events-none opacity-60' : ''
                }`}
              >
                <PaperclipIcon />
                <span className="hidden sm:inline">Materi</span>
                {libraryTotal > 0 && <span className="tabular-nums">{libraryTotal}</span>}
              </Link>
            </div>

            {completionBlocked && (
              <p className="mt-1.5 text-xs font-medium text-lilac-700">
                Selesaikan {pendingMaterials} materi lagi untuk menandai tugas selesai.
              </p>
            )}

            {expandable && expanded && (
              <div
                id={panelId}
                role="region"
                aria-label={`Detail "${todo.judul}"`}
                className="mt-3 overflow-hidden rounded-2xl border border-line bg-cream/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-paper/80 px-3.5 py-2.5">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-lilac-600">
                    <span aria-hidden="true" className="h-px w-4 bg-lilac-400" />
                    Detail tugas
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {overdue && (
                      <span className="rounded-full border border-danger-border bg-danger-surface px-2.5 py-0.5 text-xs font-semibold text-danger-text">
                        Lewat jadwal
                      </span>
                    )}
                    <StatusMark status={status} />
                  </div>
                </div>

                <div className="space-y-3 p-3.5">
                  {locked && (
                    <p className="rounded-xl border border-mint-200 bg-mint-50 px-3 py-2 text-xs leading-relaxed text-mint-700">
                      Tugas selesai terkunci. Materi &amp; lampiran hanya bisa dilihat.
                    </p>
                  )}

                  {completionBlocked && (
                    <p className="rounded-xl border border-lilac-200 bg-lilac-50/80 px-3 py-2 text-xs leading-relaxed text-lilac-700">
                      Selesaikan {pendingMaterials} materi lagi sebelum menandai tugas ini selesai.
                    </p>
                  )}

                  {entry ? (
                    <div className="rounded-xl border border-line bg-paper/80 p-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
                        Jadwal
                      </p>
                      <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-3">
                        {scheduleRows.map((row) => (
                          <div key={row.label} className="min-w-0">
                            <dt className="text-xs font-medium uppercase tracking-[0.1em] text-ink-faint">
                              {row.label}
                            </dt>
                            <dd className="mt-1 text-xs font-medium leading-snug text-ink">
                              {row.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-line bg-paper/50 px-3 py-2.5">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
                        Jadwal
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {locked
                          ? 'Tugas selesai tanpa jadwal.'
                          : 'Belum dijadwalkan. Tekan Edit untuk mengatur tanggal dan jam.'}
                      </p>
                    </div>
                  )}

                  {startedAt && (
                    <p className="rounded-xl border border-lilac-200 bg-lilac-50/70 px-3 py-2 text-xs leading-relaxed text-lilac-700">
                      <span className="font-semibold">Mulai aktual:</span>{' '}
                      {formatCompletionDateTime(startedAt) || '—'}
                    </p>
                  )}

                  {done && (
                    <p className="rounded-xl border border-mint-200 bg-mint-50 px-3 py-2 text-xs leading-relaxed text-mint-700">
                      <span className="font-semibold">Selesai pada:</span>{' '}
                      {formatCompletionDateTime(completedAt) || '—'}
                    </p>
                  )}

                  <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-paper/80 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-soft">
                      <span className="inline-flex items-baseline gap-1.5">
                        <span className="text-ink-faint">Materi</span>
                        <span className="font-semibold tabular-nums text-ink">
                          {libraryCounts.materials}
                        </span>
                      </span>
                      <span className="inline-flex items-baseline gap-1.5">
                        <span className="text-ink-faint">Lampiran</span>
                        <span className="font-semibold tabular-nums text-ink">
                          {libraryCounts.attachments}
                        </span>
                      </span>
                    </div>
                    <Link
                      href={detailHref}
                      onClick={(event) => {
                        if (isPending) event.preventDefault();
                      }}
                      aria-disabled={isPending || undefined}
                      tabIndex={isPending ? -1 : undefined}
                      className={`inline-flex min-h-8 items-center justify-center rounded-lg border border-line bg-cream/60 px-3 py-1.5 text-xs font-semibold text-lilac-700 transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                        isPending ? 'pointer-events-none opacity-60' : ''
                      }`}
                    >
                      Buka materi &amp; lampiran
                    </Link>
                  </div>

                  <div
                    className={`flex flex-col gap-2 border-t border-line/70 pt-3 sm:flex-row sm:items-center ${
                      done || hasMaterials ? 'sm:justify-end' : 'sm:justify-between'
                    }`}
                  >
                    {!done && !hasMaterials && (
                      <button
                        type="button"
                        onClick={handlePrimaryStatus}
                        disabled={isPending}
                        className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {inProgress ? <PauseIcon /> : <PlayIcon />}
                        <span className="whitespace-nowrap">
                          {inProgress
                            ? 'Tunda pengerjaan'
                            : deferred
                              ? 'Lanjutkan mengerjakan'
                              : 'Mulai mengerjakan'}
                        </span>
                      </button>
                    )}
                    <div className="flex items-center gap-2">
                      {!locked && (
                        <button
                          type="button"
                          onClick={startEditing}
                          disabled={isPending}
                          className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (!isPending) setConfirm('delete');
                        }}
                        disabled={isPending}
                        className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg border border-transparent px-3.5 py-2 text-xs font-semibold text-danger-text transition hover:border-danger-border hover:bg-danger-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {startingAt && (
        <ActualStartDialog
          open
          kind="task"
          title="Mulai mengerjakan tugas ini?"
          description={`Pastikan kamu yakin mulai mengerjakan "${todo.judul}" sekarang. Waktu mulai aktual akan dicatat dan tidak dapat diubah.`}
          schedule={entry}
          startedAt={startingAt}
          confirmLabel="Mulai mengerjakan"
          onConfirm={handleStartConfirm}
          onCancel={() => setStartingAt(null)}
        />
      )}

      {completing && (
        <CompletionDialog
          open
          kind="task"
          title="Tandai tugas ini selesai?"
          description={`"${todo.judul}" akan dikunci: tidak bisa diedit, dibuka kembali, atau diubah materi & lampirannya. Kamu masih bisa menghapusnya.`}
          schedule={entry}
          completedAt={new Date().toISOString()}
          confirmLabel="Tandai selesai"
          validateSchedule={async (candidate, { scheduleChanged } = {}) => {
            if (!scheduleChanged) return '';
            return findTaskScheduleConflict(todo.id, candidate);
          }}
          onConfirm={handleCompleteConfirm}
          onCancel={() => setCompleting(false)}
        />
      )}
      <ConfirmDialog
        open={confirm === 'delete'}
        title="Hapus tugas ini?"
        description={`"${todo.judul}" akan dihapus beserta jadwal, materi, dan lampirannya. Kamu masih punya beberapa detik untuk mengurungkannya lewat notifikasi.`}
        confirmLabel="Hapus tugas"
        tone="danger"
        onConfirm={confirmAction}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'removeSchedule'}
        title="Hapus jadwal tugas?"
        description={`Jadwal "${todo.judul}" akan dihapus, tetapi tugasnya tetap tersimpan.`}
        confirmLabel="Hapus jadwal"
        tone="danger"
        onConfirm={confirmAction}
        onCancel={() => setConfirm(null)}
      />
    </li>
  );
}
