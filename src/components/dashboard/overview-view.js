'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  formatLongDay,
  formatScheduleMoment,
  getCreatedDateKey,
  getLastNDays,
  getTodoEndKey,
  getTodoSchedule,
  getTodoStartAt,
  getTodoStartKey,
  isTodoOnDate,
  todayKey,
} from '@/lib/calendar';
import { STATUS_RANK, TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import ActivityChart from './activity-chart';
import EmptyState from './empty-state';
import QuickAdd from './quick-add';
import StatCard from './stat-card';
import StatusDonut from './status-donut';
import TaskItem from './task-item';
import { useDashboard } from './dashboard-provider';

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function OverviewView() {
  const { firstName, displayName, loading, stats, todos, schedule } = useDashboard();
  const today = todayKey();

  const activity = useMemo(
    () =>
      getLastNDays(7).map((day) => ({
        ...day,
        isToday: day.key === today,
        count: todos.filter((todo) => getCreatedDateKey(todo) === day.key).length,
      })),
    [todos, today]
  );

  const todayTodos = useMemo(
    () =>
      todos
        .filter((todo) => isTodoOnDate(todo, schedule, today))
        .sort((left, right) => {
          const statusDiff =
            STATUS_RANK[getTodoStatus(left)] - STATUS_RANK[getTodoStatus(right)];
          if (statusDiff !== 0) return statusDiff;

          const leftStart = getTodoStartAt(left, schedule)?.getTime() ?? Number.POSITIVE_INFINITY;
          const rightStart = getTodoStartAt(right, schedule)?.getTime() ?? Number.POSITIVE_INFINITY;
          return leftStart - rightStart;
        })
        .slice(0, 5),
    [todos, schedule, today]
  );

  const upcoming = useMemo(
    () =>
      stats.active
        .filter((todo) => {
          if (!getTodoSchedule(todo, schedule)) return false;
          return getTodoStartKey(todo, schedule) > today;
        })
        .sort((left, right) => {
          const leftStart = getTodoStartAt(left, schedule)?.getTime() ?? Number.POSITIVE_INFINITY;
          const rightStart = getTodoStartAt(right, schedule)?.getTime() ?? Number.POSITIVE_INFINITY;
          return leftStart - rightStart;
        })
        .slice(0, 4),
    [stats.active, schedule, today]
  );

  const recentDone = stats.done.slice(0, 3);

  const summary = loading
    ? 'Menyiapkan ringkasan hari ini...'
    : stats.total === 0
      ? 'Daftarnya masih kosong. Itu juga boleh.'
      : stats.activeCount === 0
        ? 'Semua sudah beres. Waktunya rehat.'
        : `${stats.inProgressCount} sedang dikerjakan, ${stats.notStartedCount} menunggu, ${stats.doneCount} selesai.`;

  return (
    <>
      <section className="scene-in relative mt-5 overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-cream sm:px-9 lg:px-12 lg:py-10">
        <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full border border-cream/10" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-mint-500/10 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-8 hidden text-mint-300/60 sm:block">
          <svg viewBox="0 0 60 60" className="h-9 w-9" fill="none" aria-hidden="true">
            <path d="M30 8v44M13 17l34 26M47 17 13 43" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-mint-300">
              <span className="h-px w-7 bg-mint-300/70" />
              {formatLongDay(new Date())}
            </p>
            <h1 className="mt-4 font-display text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] text-cream sm:text-5xl lg:text-[3.5rem]">
              Halo, {firstName}.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-cream/65">{summary}</p>
          </div>

          <div className="w-full max-w-xs lg:min-w-[240px]">
            <div className="flex items-end justify-between gap-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/45">
                Progres
              </span>
              <span className="font-display text-4xl leading-none tracking-[-0.03em] text-cream lg:text-5xl">
                {stats.progress}
                <span className="text-lg text-cream/45">%</span>
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream/15">
              <div
                className="h-full rounded-full bg-mint-300 transition-[width] duration-700 ease-out"
                style={{ width: `${stats.progress}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-cream/50">
              {stats.doneCount} dari {stats.total} tugas selesai
              {stats.overdue.length > 0 && (
                <>
                  {' · '}
                  <Link
                    href="/dashboard/tugas"
                    className="font-semibold text-rose-300 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    {stats.overdue.length} lewat jadwal
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="scene-in scene-in-1 relative z-10 -mt-5 px-2 sm:px-5 lg:px-8">
        <QuickAdd />
      </section>

      <section className="scene-in scene-in-2 mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Semua tugas"
          value={loading ? '—' : stats.total}
          meta={loading ? 'Memuat data' : stats.total === 0 ? 'Belum ada catatan' : 'Tercatat di akunmu'}
        />
        <StatCard
          label="Belum"
          value={loading ? '—' : stats.notStartedCount}
          meta={
            loading
              ? 'Memuat data'
              : stats.notStartedCount === 0
                ? 'Tidak ada antrean'
                : 'Menunggu digarap'
          }
          tone="neutral"
        />
        <StatCard
          label="Sedang"
          value={loading ? '—' : stats.inProgressCount}
          meta={
            loading
              ? 'Memuat data'
              : stats.inProgressCount === 0
                ? 'Belum ada yang berjalan'
                : 'Sedang kamu kerjakan'
          }
          tone="lilac"
        />
        <StatCard
          label="Selesai"
          value={loading ? '—' : stats.doneCount}
          meta={loading ? 'Memuat data' : `${stats.progress}% dari semua tugas`}
          tone="mint"
        />
      </section>

      <div className="scene-in scene-in-3 mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-start">
        <div className="space-y-5">
          <section className="rounded-[22px] border border-line bg-paper p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
                  Tujuh hari terakhir
                </p>
                <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">Ritme mencatat</h2>
              </div>
              <span className="rounded-full border border-line bg-cream/70 px-2.5 py-1 text-[10px] font-medium text-ink-faint">
                Tugas dibuat
              </span>
            </div>
            <ActivityChart data={activity} />
          </section>

          <section className="rounded-[22px] border border-line bg-paper p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mint-700">
                  Fokus sekarang
                </p>
                <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">Hari ini</h2>
              </div>
              <Link
                href="/dashboard/kalender"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                Kalender
                <Arrow />
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-4">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="h-4 w-4 rounded border border-line bg-lilac-50" />
                    <span className="h-2.5 flex-1 rounded-full bg-line" />
                  </div>
                ))}
              </div>
            ) : todayTodos.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  compact
                  title="Hari ini belum ada jadwal."
                  body="Tugas baru akan muncul di sini, atau kamu bisa langsung menaruhnya di kalender."
                />
              </div>
            ) : (
              <ul className="mt-1">
                {todayTodos.map((todo, index) => (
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
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-[22px] border border-line bg-paper p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
              Distribusi
            </p>
            <h2 className="mt-1 font-display text-xl text-ink">Status tugas</h2>
            <StatusDonut
              notStarted={stats.notStartedCount}
              inProgress={stats.inProgressCount}
              done={stats.doneCount}
            />
          </section>

          <section className="rounded-[22px] border border-line bg-lilac-50/70 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
                  Berikutnya
                </p>
                <h2 className="mt-1 font-display text-xl text-ink">Jadwal terdekat</h2>
              </div>
              <span className="font-display text-2xl text-lilac-600">{upcoming.length}</span>
            </div>

            {upcoming.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                Belum ada tugas dengan tanggal mendatang. Atur tanggal dan jam lewat halaman tugas atau kalender.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-lilac-200/60 border-t border-lilac-200/60">
                {upcoming.map((todo) => {
                  const entry = getTodoSchedule(todo, schedule);

                  return (
                    <li key={todo.id} className="py-3">
                      <p className="truncate text-[13px] font-medium text-ink">{todo.judul}</p>
                      <p className="mt-0.5 text-[10px] text-ink-faint">{todo.deskripsi || 'Tanpa catatan'}</p>
                      <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] font-medium text-lilac-600">
                        <span>Mulai {formatScheduleMoment(getTodoStartKey(todo, schedule), entry?.startTime)}</span>
                        <span className="text-ink-faint">·</span>
                        <span>Selesai {formatScheduleMoment(getTodoEndKey(todo, schedule), entry?.endTime)}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-[22px] border border-line bg-paper p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mint-700">
                  Arsip kecil
                </p>
                <h2 className="mt-1 font-display text-xl text-ink">Baru selesai</h2>
              </div>
              <Link
                href="/dashboard/tugas"
                className="text-[11px] font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                Lihat
              </Link>
            </div>

            {recentDone.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                Belum ada yang selesai. Mulai dari satu tugas kecil saja.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line/70 border-t border-line/70">
                {recentDone.map((todo) => (
                  <li key={todo.id} className="flex items-center gap-2.5 py-2.5">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-mint-100 text-mint-700">
                      <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
                        <path d="m3.4 8.3 3 3 6.2-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <p className="truncate text-[12px] text-ink-faint line-through decoration-mint-500/60">
                      {todo.judul}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <p className="mt-5 text-right text-[10px] text-ink-faint">
        Ringkasan untuk {displayName}. Tanggal dan jam jadwal tersimpan di perangkat ini.
      </p>
    </>
  );
}
