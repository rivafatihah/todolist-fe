'use client';

import { useState } from 'react';
import {
  formatRelativeDate,
  formatScheduleMoment,
  getCreatedDateKey,
  getScheduleValidationMessage,
  getTodoEndKey,
  getTodoSchedule,
  getTodoStartKey,
  isTodoOnDate,
  isTodoOverdue,
  isTodoSchedulePastEnd,
  todayKey,
} from '@/lib/calendar';
import { STATUS_META, TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import ConfirmDialog from './confirm-dialog';
import { useDashboard } from './dashboard-provider';
import TaskDetailDialog from './task-detail-dialog';
import { useTaskLibrary } from './task-library-provider';

const fieldClass =
  'block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint/70 transition focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200';

function CalendarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 shrink-0" fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function badgeTone(tone) {
  if (tone === 'rose') return 'border-rose-200 bg-rose-50 text-rose-600';
  if (tone === 'mint') return 'border-mint-200 bg-mint-50 text-mint-700';
  return 'border-line bg-cream/70 text-ink-faint';
}

function StatusChip({ status }) {
  const meta = STATUS_META[status];

  return (
    <span
      title={`Status: ${meta.label.toLowerCase()}`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.chipClass}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.shortLabel}
    </span>
  );
}

function DateBadge({ todo, schedule, done }) {
  const entry = getTodoSchedule(todo, schedule);

  if (!entry) {
    const createdKey = getCreatedDateKey(todo);
    if (!createdKey) return null;

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          title="Mengikuti tanggal tugas dibuat"
          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeTone('default')}`}
        >
          <CalendarIcon />
          Dibuat {formatRelativeDate(createdKey).toLowerCase()}
        </span>
      </div>
    );
  }

  const startKey = getTodoStartKey(todo, schedule);
  const endKey = getTodoEndKey(todo, schedule);
  const overdue = !done && isTodoOverdue(todo, schedule);
  const today = isTodoOnDate(todo, schedule, todayKey());

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        title="Tanggal dan jam mulai diatur di perangkat ini"
        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeTone(today ? 'mint' : 'default')}`}
      >
        <CalendarIcon />
        Mulai {formatScheduleMoment(startKey, entry.startTime)}
      </span>
      <span
        title="Tanggal dan jam selesai diatur di perangkat ini"
        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeTone(overdue ? 'rose' : 'default')}`}
      >
        <CalendarIcon />
        Selesai {formatScheduleMoment(endKey, entry.endTime)}
      </span>
    </div>
  );
}

export default function TaskItem({
  todo,
  index = 0,
  archive = false,
  compact = false,
  showActions = true,
}) {
  const { pendingIds, schedule, toggleTodo, setTodoStatus, updateTodo, deleteTodo, notify } =
    useDashboard();
  const { getTodoCounts } = useTaskLibrary();
  const [editing, setEditing] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editJudul, setEditJudul] = useState('');
  const [editDeskripsi, setEditDeskripsi] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [formError, setFormError] = useState('');
  const [confirm, setConfirm] = useState(null);

  const isPending = pendingIds.includes(todo.id);
  const status = getTodoStatus(todo);
  const done = status === TODO_STATUS.SELESAI;
  const inProgress = status === TODO_STATUS.SEDANG;
  const scheduled = Boolean(getTodoSchedule(todo, schedule));
  const uncheckLocked = done && isTodoSchedulePastEnd(todo, schedule);
  const libraryCounts = getTodoCounts(todo.id);
  const libraryTotal = libraryCounts.attachments + libraryCounts.materials;

  function startEditing() {
    if (isPending) return;

    const entry = getTodoSchedule(todo, schedule);

    setEditJudul(todo.judul);
    setEditDeskripsi(todo.deskripsi || '');
    setEditStartDate(entry?.startDate || '');
    setEditStartTime(entry?.startTime || '');
    setEditEndDate(entry?.endDate || '');
    setEditEndTime(entry?.endTime || '');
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

    if (isPending) return;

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

    setFormError('');

    if (!editStartDate && scheduled) {
      setConfirm('removeSchedule');
      return;
    }

    await saveEdit();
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

  return (
    <li
      className={`task-row group flex items-start gap-3 transition-opacity ${
        archive ? 'border-b border-lilac-200/60 last:border-0' : 'border-b border-line/70 last:border-0'
      } ${compact ? 'py-3' : 'py-4'} ${isPending ? 'pointer-events-none opacity-50' : ''}`}
      style={{ animationDelay: `${Math.min(index, 8) * 32}ms` }}
    >
      {editing ? (
        <form
          onSubmit={handleSave}
          noValidate
          className="w-full rounded-xl border border-line bg-paper p-3"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lilac-100 text-lilac-600">
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                <path d="m3 11.5-.4 2 2-.4 7.2-7.2-1.6-1.6L3 11.5ZM10.8 3.7l1.5-1.5 1.5 1.5-1.5 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lilac-600">
              Edit tugas
            </p>
          </div>
          <label
            htmlFor={`edit-judul-${todo.id}`}
            className="mt-3 block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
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
            className="mt-2 block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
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
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint">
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
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint">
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
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint">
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
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint">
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
            <p role="alert" className="mt-2 text-[11px] font-medium text-rose-600">
              {formError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="max-w-xs text-[10px] leading-relaxed text-ink-faint">
              Kosongkan tanggal mulai untuk menghapus jadwal. Tanggal dan jam disimpan di perangkat ini.
            </p>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isPending}
                className="rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold text-cream transition hover:bg-lilac-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? 'Menyimpan...' : 'Simpan'}
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={isPending}
                className="rounded-full px-3.5 py-1.5 text-[11px] font-medium text-ink-soft transition hover:bg-lilac-50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                Batal
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          <label
            title={
              uncheckLocked
                ? 'Jadwal sudah lewat; status selesai tidak bisa dibatalkan.'
                : undefined
            }
            className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
              uncheckLocked ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <input
              type="checkbox"
              checked={done}
              onChange={() => {
                if (isPending || uncheckLocked) return;
                toggleTodo(todo);
              }}
              disabled={isPending || uncheckLocked}
              aria-label={
                uncheckLocked
                  ? `Jadwal "${todo.judul}" sudah lewat; status selesai tidak bisa dibatalkan`
                  : `Tandai "${todo.judul}" sebagai ${done ? 'belum selesai' : 'selesai'}`
              }
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lilac-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream ${
                done
                  ? 'border-mint-700 bg-mint-700 text-white'
                  : 'border-ink/30 bg-paper group-hover:border-ink/50'
              } ${uncheckLocked ? 'opacity-60' : ''}`}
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
            <p
              className={`font-medium leading-snug transition-colors ${
                archive ? 'text-[13.5px]' : 'text-[15px]'
              } ${done ? 'text-ink-faint line-through decoration-mint-500/70' : 'text-ink'}`}
            >
              {todo.judul}
            </p>
            {todo.deskripsi && (
              <p
                className={`mt-1 text-xs leading-relaxed transition-colors ${
                  done ? 'text-ink-faint line-through decoration-mint-500/70' : 'text-ink-soft'
                }`}
              >
                {todo.deskripsi}
              </p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <DateBadge todo={todo} schedule={schedule} done={done} />
              <StatusChip status={status} />
              <button
                type="button"
                onClick={() => {
                  if (isPending) return;
                  setDetailOpen(true);
                }}
                disabled={isPending}
                title="Materi & lampiran"
                aria-label={`Buka materi dan lampiran "${todo.judul}"`}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 shrink-0" fill="none" aria-hidden="true">
                  <path
                    d="m6.2 8.8 3.4-3.4a2 2 0 1 1 2.8 2.8l-4.6 4.6a3 3 0 0 1-4.2-4.2l4.4-4.4"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="hidden sm:inline">Materi & lampiran</span>
                {libraryTotal > 0 && (
                  <span className="tabular-nums text-ink-faint">{libraryTotal}</span>
                )}
              </button>
              {!done && (
                <button
                  type="button"
                  onClick={() => {
                    if (isPending) return;
                    setTodoStatus(
                      todo,
                      inProgress ? TODO_STATUS.BELUM : TODO_STATUS.SEDANG
                    );
                  }}
                  disabled={isPending}
                  title={
                    inProgress
                      ? 'Tandai belum dikerjakan'
                      : 'Tandai sedang dikerjakan'
                  }
                  aria-label={
                    inProgress
                      ? `Tandai "${todo.judul}" belum dikerjakan`
                      : `Mulai mengerjakan "${todo.judul}"`
                  }
                  className="rounded-full border border-lilac-200 bg-lilac-50/60 px-2 py-0.5 text-[10px] font-semibold text-lilac-600 transition hover:border-lilac-300 hover:bg-lilac-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {inProgress ? 'Tunda' : 'Mulai'}
                </button>
              )}
            </div>
          </div>

          {showActions && (
            <div className="flex shrink-0 items-center gap-1.5 self-start pt-0.5">
              <button
                type="button"
                onClick={startEditing}
                disabled={isPending}
                title="Edit"
                aria-label={`Edit "${todo.judul}"`}
                className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1.5 text-[10px] font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[11px] ${
                  archive ? 'hover:border-lilac-200' : ''
                }`}
              >
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                  <path d="m3 11.5-.4 2 2-.4 7.2-7.2-1.6-1.6L3 11.5ZM10.8 3.7l1.5-1.5 1.5 1.5-1.5 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden sm:inline">Edit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isPending) setConfirm('delete');
                }}
                disabled={isPending}
                title="Hapus"
                aria-label={`Hapus "${todo.judul}"`}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50/70 px-2.5 py-1.5 text-[10px] font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-100 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[11px]"
              >
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                  <path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8h5.6l.7-8M6.5 7v3M9.5 7v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden sm:inline">Hapus</span>
              </button>
            </div>
          )}
        </>
      )}

      <TaskDetailDialog
        open={detailOpen}
        todo={todo}
        onClose={() => setDetailOpen(false)}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title="Hapus tugas ini?"
        description={`"${todo.judul}" akan dihapus beserta jadwalnya. Kamu masih punya beberapa detik untuk mengurungkannya lewat notifikasi.`}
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
