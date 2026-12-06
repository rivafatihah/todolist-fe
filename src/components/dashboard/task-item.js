'use client';

import { useState } from 'react';
import {
  formatRelativeDate,
  getTodoDateKey,
  isPastDateKey,
  isTodayKey,
} from '@/lib/calendar';
import { useDashboard } from './dashboard-provider';

const fieldClass =
  'block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint/70 transition focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200';

function DateBadge({ todo, schedule }) {
  const key = getTodoDateKey(todo, schedule);
  if (!key) return null;

  const local = Boolean(schedule?.[todo.id]);
  const past = local && !Boolean(todo.is_done) && isPastDateKey(key);
  const today = local && isTodayKey(key);

  return (
    <span
      title={local ? 'Tanggal diatur di perangkat ini' : 'Mengikuti tanggal tugas dibuat'}
      className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
        past
          ? 'border-rose-200 bg-rose-50 text-rose-600'
          : today
            ? 'border-mint-200 bg-mint-50 text-mint-700'
            : 'border-line bg-cream/70 text-ink-faint'
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
        <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      {local ? formatRelativeDate(key) : `Dibuat ${formatRelativeDate(key).toLowerCase()}`}
    </span>
  );
}

export default function TaskItem({
  todo,
  index = 0,
  archive = false,
  compact = false,
  showActions = true,
}) {
  const { pendingIds, schedule, toggleTodo, updateTodo, deleteTodo } = useDashboard();
  const [editing, setEditing] = useState(false);
  const [editJudul, setEditJudul] = useState('');
  const [editDeskripsi, setEditDeskripsi] = useState('');
  const [editDate, setEditDate] = useState('');

  const isPending = pendingIds.includes(todo.id);
  const done = Boolean(todo.is_done);

  function startEditing() {
    if (isPending) return;
    setEditJudul(todo.judul);
    setEditDeskripsi(todo.deskripsi || '');
    setEditDate(schedule?.[todo.id] || '');
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setEditJudul('');
    setEditDeskripsi('');
    setEditDate('');
  }

  async function handleSave(event) {
    event.preventDefault();
    const title = editJudul.trim();
    if (!title || isPending) return;

    const saved = await updateTodo(todo.id, {
      judul: title,
      deskripsi: editDeskripsi,
      date: editDate,
    });

    if (saved) cancelEditing();
  }

  async function handleDelete() {
    if (isPending) return;

    const confirmed = window.confirm(`Hapus tugas "${todo.judul}"?`);
    if (!confirmed) return;

    await deleteTodo(todo);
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
          <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <label className="flex items-center gap-2 rounded-lg border border-line bg-cream/60 px-3 py-2 text-xs text-ink-soft">
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-lilac-600" fill="none" aria-hidden="true">
                <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="sr-only">Tanggal tugas</span>
              <input
                type="date"
                value={editDate}
                onChange={(event) => setEditDate(event.target.value)}
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-ink-soft focus:outline-none"
              />
            </label>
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
          <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
            Kosongkan tanggal untuk memakai tanggal tugas dibuat. Tanggal disimpan di perangkat ini.
          </p>
        </form>
      ) : (
        <>
          <label className="relative mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center">
            <input
              type="checkbox"
              checked={done}
              onChange={() => toggleTodo(todo)}
              disabled={isPending}
              aria-label={`Tandai "${todo.judul}" sebagai ${done ? 'belum selesai' : 'selesai'}`}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lilac-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream ${
                done
                  ? 'border-mint-700 bg-mint-700 text-white'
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
            <DateBadge todo={todo} schedule={schedule} />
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
                onClick={handleDelete}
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
    </li>
  );
}
