'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import {
  formatCompletionDateTime,
  formatFullDate,
  formatTimeLabel,
  getTodoCompletedAt,
  getTodoSchedule,
  getTodoStartedAt,
  isTodoOverdue,
} from '@/lib/calendar';
import { STATUS_META, TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import TaskAttachments from './task-attachments';
import TaskMaterials from './task-materials';
import { useDashboard } from './dashboard-provider';
import { useTaskLibrary } from './task-library-provider';

const ORIGINS = {
  tugas: {
    href: '/dashboard/tugas',
    backLabel: 'Kembali ke daftar tugas',
  },
  ringkasan: {
    href: '/dashboard',
    backLabel: 'Kembali ke ringkasan',
  },
};

function BackIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path
        d="M13 8H4M7.5 4.5 4 8l3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NoteIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 2.8h6.2L13 5.6v7.6H4V2.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M10 2.8v3h3M6 8h5M6 10.4h4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PaperclipIcon({ className = 'h-3.5 w-3.5' }) {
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

function StatusBadge({ status }) {
  const meta = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.chipClass}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}

function getEarliestMaterialStart(materiList) {
  if (!Array.isArray(materiList) || materiList.length === 0) return null;

  const times = materiList
    .map((item) => item?.actual_start_at ?? item?.startedAt ?? null)
    .filter(Boolean)
    .sort();

  return times[0] || null;
}

export default function TaskDetailView({ todoId, from = 'tugas' }) {
  const tabsId = useId();
  const { todos, loading, schedule, completions, starts } = useDashboard();
  const { getTodoCounts } = useTaskLibrary();
  const [tab, setTab] = useState('materi');
  const origin = from === 'ringkasan' ? ORIGINS.ringkasan : ORIGINS.tugas;
  const todo = todos.find((item) => String(item.id) === String(todoId));

  if (loading && !todo) {
    return (
      <div className="mx-auto max-w-5xl">
        <section className="scene-in mt-5 border-b border-line pb-4 lg:mt-6">
          <Link
            href={origin.href}
            className="inline-flex items-center gap-2 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <BackIcon />
            {origin.backLabel}
          </Link>
        </section>

        <div className="scene-in scene-in-1 mt-4 rounded-[24px] border border-line bg-paper p-5 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)]">
          <p role="status" className="text-sm text-ink-soft">
            Memuat detail tugas...
          </p>
        </div>
      </div>
    );
  }

  if (!todo) {
    return (
      <div className="mx-auto max-w-5xl">
        <section className="scene-in mt-5 border-b border-line pb-4 lg:mt-6">
          <Link
            href={origin.href}
            className="inline-flex items-center gap-2 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <BackIcon />
            {origin.backLabel}
          </Link>
        </section>

        <section className="scene-in scene-in-1 mt-4 rounded-[24px] border border-line bg-paper p-5 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)] sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lilac-600">
            Tugas tidak ditemukan
          </p>
          <h1 className="mt-2 font-display text-2xl text-ink">Tugas ini tidak tersedia.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Mungkin tugas sudah dihapus atau tautannya tidak valid.
          </p>
          <Link
            href={origin.href}
            className="mt-5 inline-flex min-h-9 items-center justify-center rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            {origin.backLabel}
          </Link>
        </section>
      </div>
    );
  }

  const status = getTodoStatus(todo);
  const locked = status === TODO_STATUS.SELESAI;
  const entry = getTodoSchedule(todo, schedule);
  const overdue = !locked && isTodoOverdue(todo, schedule);
  const completedAt = todo.actual_end_at ?? getTodoCompletedAt(todo, completions);
  const counts = getTodoCounts(todo.id);
  const hasServerMateri = Array.isArray(todo.materi);
  const materialCount = hasServerMateri ? todo.materi.length : counts.materials;
  const materialStart = hasServerMateri
    ? getEarliestMaterialStart(todo.materi)
    : counts.startedAt;
  const startedAt =
    materialCount > 0
      ? materialStart || todo.actual_start_at || getTodoStartedAt(todo, starts)
      : todo.actual_start_at || getTodoStartedAt(todo, starts);

  const tabs = [
    {
      id: 'materi',
      label: 'Materi',
      count: materialCount,
      icon: <NoteIcon />,
    },
    {
      id: 'lampiran',
      label: 'Lampiran',
      count: counts.attachments,
      icon: <PaperclipIcon />,
    },
  ];
  const scheduleRows = entry
    ? [
        { label: 'Tanggal mulai', value: formatFullDate(entry.startDate) },
        { label: 'Jam mulai', value: formatTimeLabel(entry.startTime) || '—' },
        { label: 'Tanggal selesai', value: formatFullDate(entry.endDate) },
        { label: 'Jam selesai', value: formatTimeLabel(entry.endTime) || '—' },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl">
      <section className="scene-in mt-5 border-b border-line pb-4 lg:mt-6">
        <Link
          href={origin.href}
          className="inline-flex items-center gap-2 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
        >
          <BackIcon />
          {origin.backLabel}
        </Link>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-lilac-600">
              <span className="h-px w-7 bg-lilac-400" />
              Ruang tugas
            </p>
            <h1 className="mt-2 break-words font-display text-2xl leading-tight text-ink sm:text-3xl">
              {todo.judul}
            </h1>
            {todo.deskripsi && (
              <p className="mt-2 max-w-3xl whitespace-pre-line break-words text-sm leading-relaxed text-ink-soft">
                {todo.deskripsi}
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-ink-faint">
              {locked
                ? 'Tugas selesai terkunci. Materi dan lampiran hanya bisa dilihat.'
                : 'Jadwal, materi, dan lampiran tersimpan.'}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {overdue && (
              <span className="rounded-full border border-danger-border bg-danger-surface px-2.5 py-1 text-xs font-semibold text-danger-text">
                Lewat jadwal
              </span>
            )}
            <StatusBadge status={status} />
            {locked && (
              <span className="inline-flex items-center rounded-full border border-mint-200 bg-mint-50 px-2.5 py-1 text-xs font-semibold text-mint-700">
                Terkunci
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="scene-in scene-in-1 mt-4 rounded-[24px] border border-line bg-paper p-4 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)] sm:p-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-lilac-600">Jadwal</h2>

        {entry ? (
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            {scheduleRows.map((row) => (
              <div key={row.label} className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                  {row.label}
                </dt>
                <dd className="mt-1 text-sm font-medium leading-snug text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-line bg-cream/40 px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
            {locked
              ? 'Tugas selesai tanpa jadwal.'
              : 'Belum dijadwalkan. Atur tanggal dan jam lewat tombol Edit pada tugas ini.'}
          </p>
        )}

        {startedAt && (
          <p className="mt-4 rounded-xl border border-lilac-200 bg-lilac-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-lilac-700">
            <span className="font-semibold">Mulai aktual:</span>{' '}
            {formatCompletionDateTime(startedAt) || '—'}
          </p>
        )}

        {locked && (
          <p className="mt-4 rounded-xl border border-mint-200 bg-mint-50 px-3.5 py-2.5 text-xs leading-relaxed text-mint-700">
            <span className="font-semibold">Selesai pada:</span>{' '}
            {formatCompletionDateTime(completedAt) || '—'}
          </p>
        )}
      </section>

      <section className="scene-in scene-in-2 mt-4 rounded-[24px] border border-line bg-paper p-4 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl text-ink">Materi &amp; lampiran</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-faint">
              Kelola materi dan lampiran untuk tugas ini.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Materi dan lampiran tugas"
            className="inline-flex self-start rounded-lg border border-line bg-cream/60 p-1"
          >
            {tabs.map((item) => {
              const selected = tab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`${tabsId}-${item.id}-tab`}
                  aria-selected={selected}
                  aria-controls={`${tabsId}-${item.id}-panel`}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                    selected
                      ? 'bg-ink text-cream'
                      : 'text-ink-soft hover:bg-paper hover:text-ink'
                  }`}
                >
                  {item.icon}
                  {item.label}
                  <span
                    className={`tabular-nums ${selected ? 'text-cream/90' : 'text-ink-faint'}`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`${tabsId}-${tab}-panel`}
          aria-labelledby={`${tabsId}-${tab}-tab`}
          className="mt-5"
        >
          {tab === 'materi' ? (
            <TaskMaterials todo={todo} readOnly={locked} />
          ) : (
            <TaskAttachments todo={todo} readOnly={locked} />
          )}
        </div>
      </section>
    </div>
  );
}