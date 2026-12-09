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
  isPastDateKey,
  isTodayKey,
  parseDateKey,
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
import EmptyState from './empty-state';
import QuickAdd from './quick-add';
import TaskItem from './task-item';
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
  const selectedCounts = countTodosByStatus(selectedTodos);
  const localScheduleCount = todos.filter((todo) => Boolean(schedule?.[todo.id])).length;

  function jumpToToday() {
    const now = new Date();
    setCursor(monthCursor(now));
    setSelectedKey(todayKey());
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
  }

  const selectedDate = parseDateKey(selectedKey);
  const selectedIsPast = isPastDateKey(selectedKey);

  return (
    <>
      <section className="scene-in mt-6 flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between lg:mt-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-lilac-600">
            <span className="h-px w-7 bg-lilac-400" />
            Kalender
          </p>
          <h1 className="mt-3 font-display text-[2.3rem] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[3rem]">
            Beri tugas <span className="italic text-lilac-600">tanggalnya.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
            Lihat beban hari-harimu, atur tanggal dan jam mulai/selesai, lalu ubah atau
            hapus tanpa pindah halaman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-line bg-paper px-3 py-2 text-[11px] font-medium text-ink-faint">
            {localScheduleCount} jadwal lokal
          </span>
          <Link
            href="/dashboard/tugas"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            Semua tugas
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </section>

      <div className="scene-in scene-in-1 mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.75fr)] lg:items-start">
        <section className="rounded-[24px] border border-line bg-paper p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
                {isTodayKey(selectedKey) ? 'Hari ini' : 'Tanggal terpilih'}
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">{formatMonthYear(cursor)}</h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={jumpToToday}
                className="rounded-full border border-line bg-cream/70 px-3 py-2 text-[11px] font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={() => moveMonth(-1)}
                aria-label="Bulan sebelumnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink/20 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                <CalendarArrow direction="left" />
              </button>
              <button
                type="button"
                onClick={() => moveMonth(1)}
                aria-label="Bulan berikutnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink/20 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                <CalendarArrow direction="right" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-1 text-center text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-faint"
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
                      ? `${formatFullDate(cell.key)}, ${items.length} tugas: ${statusCounts[TODO_STATUS.SEDANG]} sedang, ${statusCounts[TODO_STATUS.BELUM]} belum, ${statusCounts[TODO_STATUS.SELESAI]} selesai`
                      : `${formatFullDate(cell.key)}, tidak ada tugas`
                  }
                  className={`group relative flex min-h-[58px] flex-col rounded-lg border p-1.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:min-h-[104px] sm:p-2 ${
                    selected
                      ? 'border-ink bg-ink text-cream shadow-[0_14px_30px_-24px_rgba(43,36,51,0.8)]'
                      : cell.inMonth
                        ? 'border-line/70 bg-paper text-ink hover:border-lilac-300 hover:bg-lilac-50/60'
                        : 'border-transparent bg-cream/50 text-ink-faint hover:border-line hover:bg-paper'
                  }`}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span
                      className={`flex h-5 min-w-5 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums sm:h-6 sm:min-w-6 sm:text-xs ${
                        today
                          ? selected
                            ? 'bg-mint-300 text-ink'
                            : 'bg-mint-100 text-mint-700'
                          : ''
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    {items.length > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold tabular-nums sm:text-[10px] ${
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
                            className={`truncate text-[13px] leading-snug ${
                              selected ? meta.selectedTitleClass : meta.titleClass
                            }`}
                          >
                            {todo.judul}
                          </span>
                        </span>
                      );
                    })}
                    {items.length > 2 && (
                      <span className={`text-[11px] ${selected ? 'text-cream/50' : 'text-ink-faint'}`}>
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

          <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3 text-[10px] text-ink-faint">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em]">
                Status
              </span>
              {STATUS_LIST.map((status) => (
                <span key={status} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
                  />
                  {STATUS_META[status].shortLabel}
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p>Klik tanggal untuk melihat dan menambah tugas.</p>
              <p>{loading ? 'Memuat tugas...' : 'Tanggal dan jam disimpan di perangkat ini.'}</p>
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-lilac-50/60 p-4 sm:p-5 lg:sticky lg:top-28">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
                {isTodayKey(selectedKey) ? 'Hari ini' : 'Jadwal hari'}
              </p>
              <h2 className="mt-1 max-w-[16rem] font-display text-xl leading-tight text-ink sm:text-2xl">
                {selectedDate ? formatFullDate(selectedKey) : 'Pilih tanggal'}
              </h2>
            </div>
            <span className="flex h-10 min-w-10 items-center justify-center rounded-full border border-lilac-200 bg-paper px-2 font-display text-xl text-lilac-600">
              {selectedTodos.length}
            </span>
          </div>

          <div className="mt-4">
            {selectedIsPast ? (
              <div className="rounded-xl border border-line bg-paper px-3.5 py-3">
                <p className="text-[11px] font-medium leading-relaxed text-ink-soft">
                  Tanggal ini sudah lewat. Tugas hanya bisa ditambahkan untuk hari ini
                  atau tanggal mendatang.
                </p>
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="mt-1.5 text-[11px] font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
                >
                  Kembali ke hari ini
                </button>
              </div>
            ) : (
              <QuickAdd key={selectedKey} defaultDate={selectedKey} stacked />
            )}
          </div>

          <div className="mt-5 border-t border-lilac-200/70 pt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Tugas pada hari ini
              </h3>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {STATUS_LIST.map((status) => (
                <span
                  key={status}
                  className="inline-flex items-center gap-1 text-[10px] font-medium text-ink-soft"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
                  />
                  <span className="tabular-nums">{selectedCounts[status]}</span>
                  {STATUS_META[status].shortLabel.toLowerCase()}
                </span>
              ))}
            </div>

            {selectedTodos.length === 0 ? (
              <div className="mt-3">
                <EmptyState
                  compact
                  title="Masih kosong."
                  body="Tambahkan satu tugas di atas untuk mengisi tanggal ini."
                />
              </div>
            ) : (
              <ul className="mt-1">
                {selectedTodos.map((todo, index) => (
                  <TaskItem
                    key={todo.id}
                    todo={todo}
                    index={index}
                    compact
                    archive={getTodoStatus(todo) === TODO_STATUS.SELESAI}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
