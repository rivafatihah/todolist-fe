'use client';

import Link from 'next/link';
import { useId } from 'react';
import {
  formatFullDate,
  formatTimeLabel,
  getTodoSchedule,
  isPastDateKey,
} from '@/lib/calendar';
import {
  STATUS_LIST,
  STATUS_META,
  TODO_STATUS,
  countTodosByStatus,
  getTodoStatus,
} from '@/lib/todo-status';
import EmptyState from './empty-state';
import ModalShell from './modal-shell';
import { useDashboard } from './dashboard-provider';

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function timeRangeLabel(entry) {
  if (!entry) return '';
  const start = formatTimeLabel(entry.startTime);
  const end = formatTimeLabel(entry.endTime);

  if (start && end) return `${start} – ${end}`;
  return start || end || 'Tanpa jam';
}

export default function DayDetailDialog({
  open,
  dateKey,
  items = [],
  onClose,
  onJumpToday,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const { schedule } = useDashboard();
  const counts = countTodosByStatus(items);
  const past = isPastDateKey(dateKey);
  const addHref = `/dashboard/tugas/baru?tanggal=${encodeURIComponent(dateKey)}&dari=kalender`;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      role="dialog"
      panelClassName="max-w-2xl"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-lilac-600">
              <span className="h-px w-6 bg-lilac-400" />
              Jadwal hari
            </p>
            <h2
              id={titleId}
              className="mt-2 break-words font-display text-xl leading-tight text-ink sm:text-2xl"
            >
              {formatFullDate(dateKey)}
            </h2>
            <p id={descriptionId} className="mt-1 max-w-md text-xs leading-relaxed text-ink-faint">
              Daftar tugas yang dijadwalkan pada tanggal ini.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-lilac-200 bg-lilac-50 px-2 font-display text-lg text-lilac-600">
              {items.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail tanggal"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {STATUS_LIST.map((status) => (
            <span
              key={status}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-soft"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
              />
              <span className="tabular-nums">{counts[status]}</span>
              {STATUS_META[status].shortLabel.toLowerCase()}
            </span>
          ))}
        </div>

        {past && (
          <div className="mt-4 rounded-xl border border-line bg-cream/60 px-3.5 py-3">
            <p className="text-xs font-medium leading-relaxed text-ink-soft">
              Tanggal ini sudah lewat. Tugas hanya bisa ditambahkan untuk hari ini atau
              tanggal mendatang.
            </p>
            <button
              type="button"
              onClick={onJumpToday}
              className="mt-1.5 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
            >
              Kembali ke hari ini
            </button>
          </div>
        )}

        <div className="mt-5 border-t border-line/80 pt-1">
          {items.length === 0 ? (
            <EmptyState
              compact
              title="Masih kosong."
              body={
                past
                  ? 'Tidak ada tugas pada tanggal ini.'
                  : 'Belum ada tugas pada tanggal ini. Tekan Tambah tugas untuk mengisinya.'
              }
            />
          ) : (
            <ul className="divide-y divide-line/70">
              {items.map((todo) => {
                const status = getTodoStatus(todo);
                const meta = STATUS_META[status];
                const done = status === TODO_STATUS.SELESAI;
                const entry = getTodoSchedule(todo, schedule);
                const timeLabel = timeRangeLabel(entry);

                return (
                  <li key={todo.id} className="flex items-start gap-3 py-3">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                        <p
                          className={`min-w-0 flex-1 break-words text-sm font-medium leading-snug ${
                            done
                              ? 'text-ink-faint line-through decoration-mint-500/70'
                              : 'text-ink'
                          }`}
                        >
                          {todo.judul}
                        </p>
                        <span className={`shrink-0 whitespace-nowrap text-right text-xs font-medium ${meta.textClass}`}>
                          {meta.shortLabel}
                        </span>
                      </div>

                      {todo.deskripsi && (
                        <p className="mt-0.5 line-clamp-2 break-words text-xs leading-relaxed text-ink-soft">
                          {todo.deskripsi}
                        </p>
                      )}

                      {timeLabel && (
                        <p className="mt-1 text-xs text-ink-faint">{timeLabel}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/dashboard/tugas"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:w-auto"
          >
            Kelola di halaman Tugas
          </Link>

          {!past && (
            <Link
              href={addHref}
              onClick={onClose}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary transition hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper sm:w-auto"
            >
              Tambah tugas
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
