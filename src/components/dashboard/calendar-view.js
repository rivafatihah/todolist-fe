'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  WEEKDAYS,
  addMonths,
  dateKey,
  formatFullDate,
  formatMonthYear,
  getMonthMatrix,
  getTodoDateKeys,
  isTodayKey,
  sortTodosByDate,
  startOfMonth,
  todayKey,
} from '@/lib/calendar';
import {
  STATUS_LIST,
  STATUS_META,
  TODO_STATUS,
  countTodosByStatus,
  getTodoStatus,
} from '@/lib/todo-status';
import DayDetailDialog from './day-detail-dialog';
import { useDashboard } from './dashboard-provider';

function monthCursor(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function CalendarArrow({ direction }) {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <path
        d={direction === 'left' ? 'M10 3.5 5.5 8l4.5 4.5' : 'M6 3.5 10.5 8 6 12.5'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CalendarView() {
  const { todos, schedule, loading } = useDashboard();
  const [cursor, setCursor] = useState(() => monthCursor(new Date()));
  const [selectedKey, setSelectedKey] = useState(() => todayKey());
  const [detailOpen, setDetailOpen] = useState(false);

  const matrix = useMemo(() => getMonthMatrix(cursor), [cursor]);

  const tasksByDate = useMemo(() => {
    const grouped = {};

    for (const todo of todos) {
      for (const key of getTodoDateKeys(todo, schedule)) {
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(todo);
      }
    }

    for (const key of Object.keys(grouped)) {
      grouped[key] = sortTodosByDate(grouped[key], schedule);
    }

    return grouped;
  }, [todos, schedule]);

  const selectedTodos = tasksByDate[selectedKey] || [];
  const localScheduleCount = todos.filter((todo) => Boolean(schedule?.[todo.id])).length;

  function jumpToToday() {
    const now = new Date();
    setCursor(monthCursor(now));
    setSelectedKey(todayKey());
    setDetailOpen(false);
  }

  function moveMonth(amount) {
    const next = addMonths(cursor, amount);
    setCursor(next);
    setSelectedKey(dateKey(next));
  }

  function selectDay(cell) {
    setSelectedKey(cell.key);

    if (!cell.inMonth) {
      setCursor(startOfMonth(cell.date));
    }

    setDetailOpen(true);
  }

  return (
    <>
      <section className="scene-in mt-5 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between lg:mt-6">
        <h1 className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-lilac-600">
          <span className="h-px w-7 bg-lilac-400" />
          Kalender
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-ink-faint">
            {localScheduleCount} jadwal lokal
          </span>
          <Link
            href="/dashboard/tugas"
            className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            Semua tugas
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </section>

      <div className="scene-in scene-in-1 mx-auto mt-5 max-w-5xl">
        <section className="rounded-[24px] border border-line bg-paper p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lilac-600">
                Jadwal bulanan
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">{formatMonthYear(cursor)}</h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={jumpToToday}
                className="rounded-lg border border-line bg-cream/70 px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={() => moveMonth(-1)}
                aria-label="Bulan sebelumnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:border-ink/20 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                <CalendarArrow direction="left" />
              </button>
              <button
                type="button"
                onClick={() => moveMonth(1)}
                aria-label="Bulan berikutnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:border-ink/20 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                <CalendarArrow direction="right" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-1 text-center text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {matrix.map((cell) => {
              const items = tasksByDate[cell.key] || [];
              const statusCounts = countTodosByStatus(items);
              const selected = selectedKey === cell.key;
              const today = isTodayKey(cell.key);

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => selectDay(cell)}
                  aria-pressed={selected}
                  aria-label={
                    items.length > 0
                      ? `${formatFullDate(cell.key)}, ${items.length} tugas: ${statusCounts[TODO_STATUS.SEDANG]} sedang, ${statusCounts[TODO_STATUS.DITUNDA]} ditunda, ${statusCounts[TODO_STATUS.BELUM]} belum, ${statusCounts[TODO_STATUS.SELESAI]} selesai`
                      : `${formatFullDate(cell.key)}, tidak ada tugas`
                  }
                  className={`group relative flex min-h-[58px] flex-col rounded-lg border p-0.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:min-h-[104px] sm:p-2 ${
                    selected
                      ? 'border-ink bg-ink text-cream shadow-[0_14px_30px_-24px_rgba(43,36,51,0.8)]'
                      : cell.inMonth
                        ? 'border-line/70 bg-paper text-ink hover:border-lilac-300 hover:bg-lilac-50/60'
                        : 'border-transparent bg-cream/50 text-ink-faint hover:border-line hover:bg-paper'
                  }`}
                >
                  <span className="flex items-center justify-between gap-0.5 sm:gap-1">
                    <span
                      className={`flex h-5 min-w-5 items-center justify-center rounded-full text-xs font-semibold tabular-nums sm:h-6 sm:min-w-6 sm:text-xs ${
                        today
                          ? selected
                            ? 'bg-accent-fixed text-on-accent'
                            : 'bg-mint-100 text-mint-700'
                          : ''
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    {items.length > 0 && (
                      <span
                        className={`rounded-full px-0.5 py-0.5 text-xs font-semibold tabular-nums sm:px-1.5 sm:text-xs ${
                          selected
                            ? 'bg-cream/15 text-cream/80'
                            : 'bg-lilac-50 text-lilac-600'
                        }`}
                      >
                        {items.length}
                      </span>
                    )}
                  </span>

                  <span className="mt-1 hidden min-w-0 flex-1 flex-col gap-0.5 sm:flex">
                    {items.slice(0, 2).map((todo) => {
                      const status = getTodoStatus(todo);
                      const meta = STATUS_META[status];

                      return (
                        <span key={todo.id} className="flex min-w-0 items-center gap-1">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              selected ? meta.selectedDotClass : meta.dotClass
                            }`}
                          />
                          <span
                            className={`truncate text-sm leading-snug ${
                              selected ? meta.selectedTitleClass : meta.titleClass
                            }`}
                          >
                            {todo.judul}
                          </span>
                        </span>
                      );
                    })}
                    {items.length > 2 && (
                      <span className={`text-xs ${selected ? 'text-cream/80' : 'text-ink-faint'}`}>
                        +{items.length - 2} lagi
                      </span>
                    )}
                  </span>

                  <span className="mt-auto flex gap-0.5 pt-1 sm:hidden">
                    {items.slice(0, 3).map((todo) => {
                      const meta = STATUS_META[getTodoStatus(todo)];

                      return (
                        <span
                          key={todo.id}
                          className={`h-1 w-1 rounded-full ${
                            selected ? meta.selectedDotClass : meta.dotClass
                          }`}
                        />
                      );
                    })}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3 text-xs text-ink-faint">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                Status
              </span>
              {STATUS_LIST.map((status) => (
                <span key={status} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
                  />
                  {STATUS_META[status].shortLabel}
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p>Klik tanggal untuk melihat detail tugas.</p>
              <p>{loading ? 'Memuat tugas...' : 'Tanggal dan jam disimpan di perangkat ini.'}</p>
            </div>
          </div>
        </section>
      </div>

      <DayDetailDialog
        open={detailOpen}
        dateKey={selectedKey}
        items={selectedTodos}
        onClose={() => setDetailOpen(false)}
        onJumpToday={jumpToToday}
      />
    </>
  );
}
