'use client';

import { useId, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  formatScheduleMoment,
  getScheduleSignature,
  getTodoEndAt,
  getTodoEndKey,
  getTodoSchedule,
  todayKey,
} from '@/lib/calendar';
import { persistOverdueAcks, readOverdueAcks } from '@/lib/local-store';
import ModalShell from './modal-shell';
import { useDashboard } from './dashboard-provider';

export default function OverdueAlert() {
  const router = useRouter();
  const { user, schedule, stats, loading, notify } = useDashboard();
  const [acks, setAcks] = useState(() => readOverdueAcks(user));
  const [dismissed, setDismissed] = useState({ day: '', signature: '' });
  const titleId = useId();
  const descriptionId = useId();

  const today = todayKey();

  const fresh = useMemo(
    () =>
      stats.overdue
        .filter((todo) => {
          const signature = getScheduleSignature(todo, schedule);
          return signature && acks[signature] !== today;
        })
        .sort((left, right) => {
          const leftEnd = getTodoEndAt(left, schedule)?.getTime() ?? Number.POSITIVE_INFINITY;
          const rightEnd = getTodoEndAt(right, schedule)?.getTime() ?? Number.POSITIVE_INFINITY;
          return leftEnd - rightEnd;
        }),
    [acks, schedule, stats.overdue, today]
  );

  const currentSignature = useMemo(
    () =>
      fresh
        .map((todo) => getScheduleSignature(todo, schedule))
        .sort()
        .join('|'),
    [fresh, schedule]
  );

  const open =
    !loading &&
    fresh.length > 0 &&
    !(dismissed.day === today && dismissed.signature === currentSignature);

  function acknowledge() {
    if (!fresh.length) {
      setDismissed({ day: today, signature: currentSignature });
      return;
    }

    const next = { ...acks };

    for (const todo of fresh) {
      const signature = getScheduleSignature(todo, schedule);
      if (signature) next[signature] = today;
    }

    setAcks(next);
    persistOverdueAcks(user, next);
    setDismissed({ day: today, signature: currentSignature });
    notify(`${fresh.length} tugas lewat jadwal dan belum selesai.`, 'error');
  }

  function viewTasks() {
    acknowledge();
    router.push('/dashboard/tugas');
  }

  const preview = fresh.slice(0, 5);
  const remaining = fresh.length - preview.length;

  return (
    <ModalShell
      open={open}
      onClose={acknowledge}
      labelledBy={titleId}
      describedBy={descriptionId}
    >
      <div className="p-5 sm:p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-700">
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M8 4.2v4.4M8 11.4v.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </span>

        <h2 id={titleId} className="mt-4 font-display text-xl leading-tight text-ink">
          Ada tugas lewat jadwal
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-ink-soft">
          {fresh.length} tugas sudah melewati tanggal selesai dan belum dicentang.
          Selesaikan, ubah jadwalnya, atau tandai selesai agar daftar tetap rapi.
        </p>

        <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-line bg-cream/60 p-2.5">
          {preview.map((todo) => (
            <li key={todo.id} className="rounded-lg bg-paper px-3 py-2">
              <p className="truncate text-[13px] font-medium text-ink">{todo.judul}</p>
              <p className="mt-0.5 text-[10px] font-medium text-rose-600">
                Selesai{' '}
                {formatScheduleMoment(
                  getTodoEndKey(todo, schedule),
                  getTodoSchedule(todo, schedule)?.endTime
                )}
              </p>
            </li>
          ))}
          {remaining > 0 && (
            <li className="px-3 py-1 text-[11px] font-medium text-ink-faint">
              +{remaining} tugas lainnya
            </li>
          )}
        </ul>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={acknowledge}
            className="rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            Nanti
          </button>
          <button
            type="button"
            autoFocus
            onClick={viewTasks}
            className="rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Lihat tugas
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
