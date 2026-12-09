'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getTodoSchedule, getTodoStartKey } from '@/lib/calendar';
import { TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import EmptyState from './empty-state';
import QuickAdd from './quick-add';
import TaskItem from './task-item';
import { useDashboard } from './dashboard-provider';

const filters = [
  { id: 'all', label: 'Semua' },
  { id: 'belum', label: 'Belum' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'selesai', label: 'Selesai' },
];

function sortKey(todo, schedule) {
  const key = getTodoStartKey(todo, schedule) || '9999-99-99';
  const time = getTodoSchedule(todo, schedule)?.startTime || '99:99';
  return `${key}T${time}`;
}

function sortTodos(list, sort, schedule) {
  return [...list].sort((left, right) => {
    if (sort === 'title') return left.judul.localeCompare(right.judul, 'id');

    if (sort === 'due') {
      return sortKey(left, schedule).localeCompare(sortKey(right, schedule));
    }

    return String(right.created_at || right.id).localeCompare(String(left.created_at || left.id));
  });
}

function SectionHeader({ eyebrow, title, count, tone = 'neutral' }) {
  const accent =
    tone === 'mint'
      ? 'text-mint-700'
      : tone === 'lilac'
        ? 'text-lilac-600'
        : 'text-ink-faint';
  const badge =
    tone === 'mint'
      ? 'border-mint-200 bg-mint-50 text-mint-700'
      : tone === 'lilac'
        ? 'border-lilac-200 bg-lilac-50 text-lilac-600'
        : 'border-line bg-paper text-ink-soft';

  return (
    <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
      <div>
        <p className={`text-[9px] font-semibold uppercase tracking-[0.18em] ${accent}`}>
          {eyebrow}
        </p>
        <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">{title}</h2>
      </div>
      <span
        className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full border px-2.5 text-xs font-semibold tabular-nums ${badge}`}
      >
        {count}
      </span>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="flex items-center gap-3 py-2">
          <span className="h-4 w-4 rounded border border-line bg-lilac-50" />
          <div className="flex-1 space-y-2">
            <span className="block h-2.5 rounded-full bg-line" style={{ width: `${72 - item * 8}%` }} />
            <span className="block h-2 w-24 rounded-full bg-line/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TasksView() {
  const { todos, schedule, stats, loading } = useDashboard();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('due');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return todos;

    return todos.filter((todo) =>
      `${todo.judul} ${todo.deskripsi || ''}`.toLowerCase().includes(needle)
    );
  }, [todos, query]);

  const grouped = useMemo(() => {
    const belum = [];
    const sedang = [];
    const selesai = [];

    for (const todo of filtered) {
      const status = getTodoStatus(todo);

      if (status === TODO_STATUS.SEDANG) {
        sedang.push(todo);
      } else if (status === TODO_STATUS.SELESAI) {
        selesai.push(todo);
      } else {
        belum.push(todo);
      }
    }

    return {
      belum: sortTodos(belum, sort, schedule),
      sedang: sortTodos(sedang, sort, schedule),
      selesai: sortTodos(selesai, sort, schedule),
    };
  }, [filtered, sort, schedule]);

  const counts = {
    all: filtered.length,
    belum: grouped.belum.length,
    sedang: grouped.sedang.length,
    selesai: grouped.selesai.length,
  };

  const showAll = filter === 'all';
  const showBelum = showAll || filter === 'belum';
  const showSedang = showAll || filter === 'sedang';
  const showSelesai = showAll || filter === 'selesai';
  const hasResults = filtered.length > 0;

  return (
    <>
      <section className="scene-in mt-6 flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between lg:mt-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-lilac-600">
            <span className="h-px w-7 bg-lilac-400" />
            Daftar tugas
          </p>
          <h1 className="mt-3 font-display text-[2.3rem] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[3rem]">
            Semua yang perlu <span className="italic text-lilac-600">dibereskan.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
            {stats.total === 0
              ? 'Mulai dari satu baris. Kiroku akan menyimpannya sampai kamu siap mencentang.'
              : `${stats.inProgressCount} sedang dikerjakan, ${stats.notStartedCount} menunggu, ${stats.doneCount} selesai. Cari, atur tanggal dan jam, lalu kerjakan satu per satu.`}
          </p>
        </div>

        <Link
          href="/dashboard/kalender"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
        >
          Buka kalender
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>

      <section className="scene-in scene-in-1 mt-5">
        <QuickAdd />
      </section>

      <section className="scene-in scene-in-2 mt-5 rounded-[22px] border border-line bg-paper p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full max-w-md">
            <span className="sr-only">Cari tugas</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="4" stroke="currentColor" strokeWidth="1.4" />
                <path d="m10 10 3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul atau catatan..."
              className="w-full rounded-full border border-line bg-cream/60 py-2.5 pl-9 pr-9 text-sm text-ink placeholder:text-ink-faint/80 focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-faint transition hover:bg-lilac-50 hover:text-ink"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full border border-line bg-cream/60 p-1">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  aria-pressed={filter === item.id}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                    filter === item.id
                      ? 'bg-ink text-cream'
                      : 'text-ink-soft hover:bg-paper hover:text-ink'
                  }`}
                >
                  {item.label} <span className="ml-0.5 tabular-nums opacity-60">{counts[item.id]}</span>
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 rounded-full border border-line bg-cream/60 px-3 py-2 text-[11px] font-medium text-ink-soft">
              <span className="text-ink-faint">Urutkan</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="border-0 bg-transparent p-0 pr-4 text-[11px] font-semibold text-ink focus:outline-none"
              >
                <option value="due">Jadwal</option>
                <option value="newest">Terbaru</option>
                <option value="title">Judul</option>
              </select>
            </label>
          </div>
        </div>

        {query && (
          <p className="mt-3 text-[11px] text-ink-faint">
            {filtered.length} hasil untuk “{query}”.
          </p>
        )}
      </section>

      {loading ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <section className="rounded-[22px] border border-line bg-paper p-5">
            <ListSkeleton />
          </section>
          <section className="rounded-[22px] border border-line bg-paper p-5">
            <ListSkeleton />
          </section>
        </div>
      ) : !hasResults ? (
        <div className="mt-6">
          <EmptyState
            title={query ? 'Tidak ada yang cocok.' : 'Tidak ada tugas.'}
            body={
              query
                ? 'Coba kata kunci lain, atau hapus pencarian untuk melihat semua tugas.'
                : 'Tulis satu tugas di atas. Nanti bisa diatur tanggal dan jamnya lewat kalender.'
            }
          />
        </div>
      ) : (
        <div
          className={`mt-6 grid gap-5 ${
            showAll ? 'lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-start' : ''
          }`}
        >
          {(showSedang || showBelum) && (
            <div className={showAll ? 'space-y-5' : ''}>
              {showSedang && (
                <section className="rounded-[22px] border border-line bg-paper p-5">
                  <SectionHeader
                    eyebrow="Fokus sekarang"
                    title="Sedang dikerjakan"
                    count={grouped.sedang.length}
                    tone="lilac"
                  />
                  {grouped.sedang.length === 0 ? (
                    <div className="mt-4">
                      <EmptyState
                        compact
                        title={
                          query
                            ? 'Tidak ada hasil yang sedang dikerjakan.'
                            : 'Belum ada yang sedang dikerjakan.'
                        }
                        body={
                          query
                            ? 'Coba cari di bagian lain.'
                            : 'Tekan Mulai pada tugas yang mau kamu kerjakan sekarang.'
                        }
                      />
                    </div>
                  ) : (
                    <ul className="mt-1">
                      {grouped.sedang.map((todo, index) => (
                        <TaskItem key={todo.id} todo={todo} index={index} />
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {showBelum && (
                <section className="rounded-[22px] border border-line bg-paper p-5">
                  <SectionHeader
                    eyebrow="Antrean"
                    title="Belum dikerjakan"
                    count={grouped.belum.length}
                  />
                  {grouped.belum.length === 0 ? (
                    <div className="mt-4">
                      <EmptyState
                        compact
                        title={
                          query
                            ? 'Tidak ada hasil di antrean.'
                            : 'Tidak ada yang menunggu.'
                        }
                        body={
                          query
                            ? 'Coba cari di bagian lain.'
                            : 'Tambah tugas baru, atau tekan Tunda pada tugas yang sedang berjalan.'
                        }
                      />
                    </div>
                  ) : (
                    <ul className="mt-1">
                      {grouped.belum.map((todo, index) => (
                        <TaskItem key={todo.id} todo={todo} index={index} />
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          )}

          {showSelesai && (
            <section
              className={`${
                showAll
                  ? 'rounded-[22px] border border-line bg-lilac-50/70 p-5 lg:sticky lg:top-28'
                  : 'rounded-[22px] border border-line bg-paper p-5'
              }`}
            >
              <SectionHeader
                eyebrow="Arsip"
                title="Selesai"
                count={grouped.selesai.length}
                tone="mint"
              />
              {grouped.selesai.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    compact
                    done
                    title="Belum ada yang selesai."
                    body="Tandai tugas yang sudah beres; arsipnya akan muncul di sini."
                  />
                </div>
              ) : (
                <ul className="mt-1">
                  {grouped.selesai.map((todo, index) => (
                    <TaskItem key={todo.id} todo={todo} index={index} archive />
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </>
  );
}
