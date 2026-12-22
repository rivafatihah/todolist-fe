'use client';

import { useId, useState } from 'react';
import { formatFullDate, formatTimeLabel, getTodoSchedule } from '@/lib/calendar';
import { TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import ModalShell from './modal-shell';
import TaskAttachments from './task-attachments';
import TaskMaterials from './task-materials';
import { useTaskLibrary } from './task-library-provider';
import { useDashboard } from './dashboard-provider';

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="m4.5 4.5 7 7m0-7-7 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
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

export default function TaskDetailDialog({ open, todo, onClose }) {
  const titleId = useId();
  const descriptionId = useId();
  const tabsId = useId();
  const { getTodoCounts } = useTaskLibrary();
  const { schedule } = useDashboard();
  const [tab, setTab] = useState('materi');
  const locked = getTodoStatus(todo) === TODO_STATUS.SELESAI;

  if (!todo) return null;

  function handleClose() {
    setTab('materi');
    onClose?.();
  }

  const entry = getTodoSchedule(todo, schedule);
  const counts = getTodoCounts(todo.id);
  const tabs = [
    {
      id: 'materi',
      label: 'Materi',
      count: counts.materials,
      icon: <NoteIcon />,
    },
    {
      id: 'lampiran',
      label: 'Lampiran',
      count: counts.attachments,
      icon: <PaperclipIcon />,
    },
  ];

  return (
    <ModalShell
      open={open}
      onClose={handleClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      role="dialog"
      panelClassName="max-w-2xl"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-lilac-600">
              <span className="h-px w-6 bg-lilac-400" />
              Ruang tugas
            </p>
            <h2
              id={titleId}
              className="mt-2 break-words font-display text-xl leading-tight text-ink sm:text-2xl"
            >
              {todo.judul}
            </h2>
            {locked && (
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-mint-200 bg-mint-50 px-2.5 py-1 text-xs font-semibold text-mint-700">
                Terkunci
              </span>
            )}
            <p id={descriptionId} className="mt-1.5 text-xs leading-relaxed text-ink-faint">
              {locked
                ? 'Tugas selesai terkunci. Materi dan lampiran hanya bisa dilihat.'
                : 'Jadwal, materi, dan lampiran di bawah tersimpan di browser ini, bukan di server.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup detail tugas"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <CloseIcon />
          </button>
        </div>

        {entry ? (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-line bg-cream/50 p-3.5">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                Tanggal mulai
              </dt>
              <dd className="mt-0.5 text-xs font-medium text-ink">
                {formatFullDate(entry.startDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                Jam mulai
              </dt>
              <dd className="mt-0.5 text-xs font-medium text-ink">
                {formatTimeLabel(entry.startTime) || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                Tanggal selesai
              </dt>
              <dd className="mt-0.5 text-xs font-medium text-ink">
                {formatFullDate(entry.endDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                Jam selesai
              </dt>
              <dd className="mt-0.5 text-xs font-medium text-ink">
                {formatTimeLabel(entry.endTime) || '—'}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-line bg-cream/40 px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
            {locked
              ? 'Tugas selesai tanpa jadwal.'
              : 'Belum dijadwalkan. Atur tanggal dan jam lewat tombol Edit pada tugas ini.'}
          </p>
        )}

        <div
          role="tablist"
          aria-label="Materi dan lampiran tugas"
          className="mt-4 inline-flex rounded-lg border border-line bg-cream/60 p-1"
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

        <div
          role="tabpanel"
          id={`${tabsId}-${tab}-panel`}
          aria-labelledby={`${tabsId}-${tab}-tab`}
          className="mt-4"
        >
          {tab === 'materi' ? (
            <TaskMaterials todo={todo} readOnly={locked} />
          ) : (
            <TaskAttachments todo={todo} readOnly={locked} />
          )}
        </div>
      </div>
    </ModalShell>
  );
}
