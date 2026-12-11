'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  dateKey,
  formatLongDay,
  formatMonthYear,
  formatShortDate,
  getCreatedDateKey,
  getTodoSchedule,
  getTodoStartKey,
  isTodoOnDate,
  isTodoOverdue,
  parseDateKey,
  todayKey,
} from '@/lib/calendar';
import { STATUS_LIST, STATUS_META, TODO_STATUS, getTodoStatus } from '@/lib/todo-status';
import EmptyState from './empty-state';
import QuickAddLauncher from './quick-add-launcher';
import TaskItem from './task-item';
import TasksHeroScene, { TasksEmptyScene } from './tasks-hero-scene';
import { ScribbleUnderline } from '@/components/landing/illustrations';
import { useDashboard } from './dashboard-provider';

const filters = [
  { id: 'all', label: 'Semua' },
  { id: 'belum', label: 'Belum' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'selesai', label: 'Selesai' },
];

const filterStatus = {
  belum: TODO_STATUS.BELUM,
  sedang: TODO_STATUS.SEDANG,
  selesai: TODO_STATUS.SELESAI,
};

const INITIAL_VISIBLE_PER_GROUP = 5;
const LOAD_MORE_STEP = 5;
const UNKNOWN_MONTH_KEY = 'tanpa-tanggal';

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

function groupTodos(todos, schedule, sort) {
  const today = todayKey();
  const todayDate = parseDateKey(today);
  const tomorrowKey = dateKey(
    new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + 1)
  );
  const weekEndKey = dateKey(
    new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + 7)
  );

  const buckets = {
    overdue: [],
    today: [],
    tomorrow: [],
    week: [],
    later: [],
    unplanned: [],
    done: [],
  };

  for (const todo of todos) {
    if (getTodoStatus(todo) === TODO_STATUS.SELESAI) {
      buckets.done.push(todo);
      continue;
    }

    if (isTodoOverdue(todo, schedule)) {
      buckets.overdue.push(todo);
      continue;
    }

    const entry = getTodoSchedule(todo, schedule);

    if (!entry) {
      buckets.unplanned.push(todo);
      continue;
    }

    if (isTodoOnDate(todo, schedule, today)) {
      buckets.today.push(todo);
      continue;
    }

    if (entry.startDate === tomorrowKey) {
      buckets.tomorrow.push(todo);
      continue;
    }

    if (entry.startDate > tomorrowKey && entry.startDate <= weekEndKey) {
      buckets.week.push(todo);
      continue;
    }

    buckets.later.push(todo);
  }

  return [
    {
      id: 'overdue',
      label: 'Terlewat',
      eyebrow: 'Perlu perhatian',
      tone: 'rose',
      items: buckets.overdue,
    },
    {
      id: 'today',
      label: 'Hari ini',
      eyebrow: formatLongDay(new Date()),
      tone: 'lilac',
      items: buckets.today,
    },
    {
      id: 'tomorrow',
      label: 'Besok',
      eyebrow: formatShortDate(tomorrowKey),
      items: buckets.tomorrow,
    },
    {
      id: 'week',
      label: 'Minggu ini',
      eyebrow: 'Tujuh hari ke depan',
      items: buckets.week,
    },
    {
      id: 'later',
      label: 'Nanti',
      eyebrow: 'Setelah minggu ini',
      items: buckets.later,
    },
    {
      id: 'unplanned',
      label: 'Tanpa jadwal',
      eyebrow: 'Belum ditentukan',
      items: buckets.unplanned,
    },
    {
      id: 'done',
      label: 'Selesai',
      eyebrow: 'Arsip',
      tone: 'mint',
      collapsible: true,
      items: sortTodos(buckets.done, sort === 'due' ? 'newest' : sort, schedule),
    },
  ].filter((group) => group.items.length > 0);
}

function getDoneMonthKey(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);
  const backendEndDate =
    typeof todo?.tanggal_selesai === 'string' ? todo.tanggal_selesai.slice(0, 10) : '';
  const dateKeyValue = [entry?.endDate, backendEndDate, getCreatedDateKey(todo)].find(
    (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  );

  return dateKeyValue ? dateKeyValue.slice(0, 7) : UNKNOWN_MONTH_KEY;
}

function groupDoneByMonth(items, schedule) {
  const buckets = new Map();

  for (const todo of items) {
    const key = getDoneMonthKey(todo, schedule);
    const bucket = buckets.get(key);

    if (bucket) bucket.push(todo);
    else buckets.set(key, [todo]);
  }

  return [...buckets.entries()]
    .map(([key, monthItems]) => {
      const date = key === UNKNOWN_MONTH_KEY ? null : parseDateKey(`${key}-01`);

      return {
        id: key,
        label: date ? formatMonthYear(date) : 'Tanpa tanggal',
        items: monthItems,
      };
    })
    .sort((left, right) => {
      if (left.id === UNKNOWN_MONTH_KEY) return 1;
      if (right.id === UNKNOWN_MONTH_KEY) return -1;
      return right.id.localeCompare(left.id);
    });
}

function groupTone(tone) {
  if (tone === 'rose') {
    return { accent: 'text-rose-600', dot: 'border-rose-300 bg-rose-100' };
  }

  if (tone === 'mint') {
    return { accent: 'text-mint-700', dot: 'border-mint-300 bg-mint-100' };
  }

  if (tone === 'lilac') {
    return { accent: 'text-lilac-600', dot: 'border-lilac-300 bg-lilac-100' };
  }

  return { accent: 'text-ink-faint', dot: 'border-line bg-paper' };
}

function ChevronIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="m4.5 6 3.5 3.5L11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TimelineSkeleton() {
  return (
    <div className="mt-6 space-y-8">
      {[0, 1].map((group) => (
        <div key={group} className="relative pl-8">
          <span
            aria-hidden="true"
            className="absolute left-0 top-2.5 h-2.5 w-2.5 rounded-full bg-line"
          />
          <div className="h-2 w-24 rounded-full bg-line" />
          <div className="mt-2 h-5 w-40 rounded bg-line/80" />
          <div className="mt-4 space-y-5">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <span className="hidden h-2.5 w-10 rounded-full bg-line/70 sm:block" />
                <span className="h-[18px] w-[18px] shrink-0 rounded-[5px] border border-line bg-lilac-50" />
                <div className="flex-1 space-y-2">
                  <span
                    className="block h-2.5 rounded-full bg-line"
                    style={{ width: `${68 - item * 10}%` }}
                  />
                  <span className="block h-2 w-28 rounded-full bg-line/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TaskRows({ id, items, archive = false }) {
  return (
    <ul id={id} className="mt-1.5">
      {items.map((todo, index) => (
        <TaskItem
          key={todo.id}
          todo={todo}
          index={index}
          timeline
          expandable
          archive={archive}
        />
      ))}
    </ul>
  );
}

function BatchControls({ listId, total, visibleCount, onShowMore, onShowAll, onReset }) {
  const remaining = total - visibleCount;
  const canCollapse = visibleCount > INITIAL_VISIBLE_PER_GROUP && total > INITIAL_VISIBLE_PER_GROUP;
  const nextBatch = Math.min(LOAD_MORE_STEP, remaining);

  if (remaining <= 0 && !canCollapse) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2">
      {remaining > 0 ? (
        <>
          <button
            type="button"
            onClick={onShowMore}
            aria-controls={listId}
            className="text-[11px] font-semibold text-lilac-700 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            Tampilkan {nextBatch} lagi
          </button>
          {remaining > LOAD_MORE_STEP && (
            <button
              type="button"
              onClick={onShowAll}
              aria-controls={listId}
              className="text-[11px] font-medium text-ink-faint transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              Semua ({total})
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={onReset}
          aria-controls={listId}
          className="text-[11px] font-medium text-ink-faint transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          Ringkas
        </button>
      )}
    </div>
  );
}

function TaskList({ group }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PER_GROUP);
  const listId = `task-group-${group.id}`;
  const visibleItems = group.items.slice(0, visibleCount);

  return (
    <>
      <TaskRows id={listId} items={visibleItems} />
      <BatchControls
        listId={listId}
        total={group.items.length}
        visibleCount={visibleItems.length}
        onShowMore={() =>
          setVisibleCount((count) => Math.min(count + LOAD_MORE_STEP, group.items.length))
        }
        onShowAll={() => setVisibleCount(group.items.length)}
        onReset={() => setVisibleCount(INITIAL_VISIBLE_PER_GROUP)}
      />
    </>
  );
}

function ArchiveMonth({ month, open, onToggle, schedule, sort }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PER_GROUP);
  const listId = `archive-month-${month.id}`;
  const sortedItems = useMemo(
    () => sortTodos(month.items, sort, schedule),
    [month.items, sort, schedule]
  );
  const visibleItems = sortedItems.slice(0, visibleCount);

  return (
    <div className="border-t border-lilac-200/60">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={listId}
        className="flex w-full items-center justify-between gap-4 py-2.5 text-left transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        <span className="text-xs font-semibold text-ink-soft">{month.label}</span>
        <span className="flex shrink-0 items-center gap-2.5">
          <span className="text-[11px] font-medium tabular-nums text-ink-faint">
            {month.items.length} tugas
          </span>
          <ChevronIcon
            className={`h-3 w-3 text-ink-faint transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <>
          <TaskRows id={listId} items={visibleItems} archive />
          <BatchControls
            listId={listId}
            total={sortedItems.length}
            visibleCount={visibleItems.length}
            onShowMore={() =>
              setVisibleCount((count) => Math.min(count + LOAD_MORE_STEP, sortedItems.length))
            }
            onShowAll={() => setVisibleCount(sortedItems.length)}
            onReset={() => setVisibleCount(INITIAL_VISIBLE_PER_GROUP)}
          />
        </>
      )}
    </div>
  );
}

function DoneArchive({ items, schedule, sort, query }) {
  const months = useMemo(() => groupDoneByMonth(items, schedule), [items, schedule]);
  const searching = Boolean(query.trim());
  const [openMonths, setOpenMonths] = useState(() => {
    if (!months.length) return new Set();
    if (searching) return new Set(months.map((month) => month.id));
    return new Set([months[0].id]);
  });

  if (months.length === 0) return null;

  function toggleMonth(id) {
    setOpenMonths((prev) => {
      const next = new Set(prev);

      if (next.has(id)) next.delete(id);
      else next.add(id);

      return next;
    });
  }

  return (
    <div className="mt-1.5">
      <p className="pb-1 text-[10px] leading-relaxed text-ink-faint">
        Dikelompokkan berdasarkan jadwal selesai atau tanggal dibuat.
      </p>
      {months.map((month) => (
        <ArchiveMonth
          key={month.id}
          month={month}
          open={openMonths.has(month.id)}
          onToggle={() => toggleMonth(month.id)}
          schedule={schedule}
          sort={sort}
        />
      ))}
    </div>
  );
}

export default function TasksView() {
  const { todos, schedule, stats, loading } = useDashboard();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('due');
  const [doneOpen, setDoneOpen] = useState(false);
  const searching = Boolean(query.trim());

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return todos;

    return todos.filter((todo) =>
      `${todo.judul} ${todo.deskripsi || ''}`.toLowerCase().includes(needle)
    );
  }, [todos, query]);

  const counts = useMemo(() => {
    const next = { all: filtered.length, belum: 0, sedang: 0, selesai: 0 };

    for (const todo of filtered) {
      const status = getTodoStatus(todo);

      if (status === TODO_STATUS.SEDANG) next.sedang += 1;
      else if (status === TODO_STATUS.SELESAI) next.selesai += 1;
      else next.belum += 1;
    }

    return next;
  }, [filtered]);

  const visibleTodos = useMemo(() => {
    if (filter === 'all') return filtered;
    return filtered.filter((todo) => getTodoStatus(todo) === filterStatus[filter]);
  }, [filtered, filter]);

  const groups = useMemo(
    () => groupTodos(sortTodos(visibleTodos, sort, schedule), schedule, sort),
    [visibleTodos, sort, schedule]
  );

  const statusCounts = {
    [TODO_STATUS.BELUM]: stats.notStartedCount,
    [TODO_STATUS.SEDANG]: stats.inProgressCount,
    [TODO_STATUS.SELESAI]: stats.doneCount,
  };

  const progressSegments = [
    { id: TODO_STATUS.BELUM, value: stats.notStartedCount, className: 'bg-ink/25' },
    { id: TODO_STATUS.SEDANG, value: stats.inProgressCount, className: 'bg-lilac-400' },
    { id: TODO_STATUS.SELESAI, value: stats.doneCount, className: 'bg-mint-500' },
  ];

  function selectFilter(next) {
    setFilter(next);
    setDoneOpen(next === 'selesai');
  }

  return (
    <>
      <section className="scene-in mt-6 border-b border-line pb-7 lg:mt-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-12 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 max-w-2xl">
            <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-lilac-600">
              <span className="h-px w-7 bg-lilac-400" />
              Daftar tugas
            </p>
            <h1 className="mt-3 font-display text-[2.3rem] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[3rem]">
              Semua yang perlu{' '}
              <span className="relative inline-block italic text-lilac-600">
                dibereskan.
                <ScribbleUnderline
                  animated
                  className="pointer-events-none absolute -bottom-2 left-0 h-auto w-full opacity-90"
                />
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-ink-soft">
              {stats.total === 0
                ? 'Mulai dari satu baris. Kiroku akan menyimpannya sampai kamu siap mencentang.'
                : `${stats.inProgressCount} sedang dikerjakan, ${stats.notStartedCount} menunggu, ${stats.doneCount} selesai. Cari, atur tanggal dan jam, lalu kerjakan satu per satu.`}
            </p>
          </div>

          <div className="flex w-full flex-col items-start gap-2.5 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-end lg:gap-3">
            <TasksHeroScene className="w-full max-w-[380px] sm:max-w-[330px] lg:max-w-none" />
            <Link
              href="/dashboard/kalender"
              className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
            >
              Buka kalender
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {filter !== 'selesai' && (
        <section className="scene-in scene-in-1 mt-5">
          <QuickAddLauncher />
        </section>
      )}

      {!loading && stats.total > 0 && (
        <section className="scene-in scene-in-2 mt-6" aria-label="Progres tugas">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <div className="flex items-baseline gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mint-700">
                Progres
              </p>
              <p className="font-display text-2xl leading-none text-ink">
                {stats.progress}
                <span className="text-sm text-ink-faint">%</span>
              </p>
            </div>
            <p className="text-[11px] text-ink-faint">
              {stats.doneCount} dari {stats.total} tugas selesai
            </p>
          </div>
          <div className="mt-2 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-line/60">
            {progressSegments.map((segment) =>
              segment.value > 0 ? (
                <span
                  key={segment.id}
                  className={`h-full ${segment.className}`}
                  style={{ width: `${(segment.value / stats.total) * 100}%` }}
                />
              ) : null
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-ink-faint">
            {STATUS_LIST.map((status) => (
              <span key={status} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
                />
                <span className="tabular-nums">{statusCounts[status]}</span>
                {STATUS_META[status].shortLabel.toLowerCase()}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="scene-in scene-in-2 mt-5 rounded-[20px] border border-line bg-paper p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full max-w-md">
            <span className="sr-only">
              {filter === 'selesai' ? 'Cari di arsip selesai' : 'Cari tugas'}
            </span>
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
              placeholder={
                filter === 'selesai'
                  ? 'Cari di arsip selesai...'
                  : 'Cari judul atau catatan...'
              }
              className="w-full rounded-lg border border-line bg-cream/60 py-2.5 pl-9 pr-9 text-sm text-ink placeholder:text-ink-faint/80 focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-faint transition hover:bg-lilac-50 hover:text-ink"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </label>

          <label className="inline-flex items-center gap-2 text-[11px] font-medium text-ink-faint">
            Urutkan
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-lg border border-line bg-cream/60 px-2.5 py-2 text-[11px] font-semibold text-ink-soft focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200"
            >
              <option value="due">Jadwal</option>
              <option value="newest">Terbaru</option>
              <option value="title">Judul</option>
            </select>
          </label>
        </div>

        <div className="mt-3 flex items-center gap-1 overflow-x-auto border-t border-line/70 pt-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filters.map((item) => {
            const active = filter === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectFilter(item.id)}
                aria-pressed={active}
                className={`shrink-0 border-b-2 px-3 py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                  active
                    ? 'border-ink text-ink'
                    : 'border-transparent text-ink-faint hover:text-ink'
                }`}
              >
                {item.label}
                <span className="ml-1 tabular-nums opacity-60">{counts[item.id]}</span>
              </button>
            );
          })}
        </div>

        {query && (
          <p className="mt-2 text-[11px] text-ink-faint">
            {visibleTodos.length} hasil untuk “{query}”
            {filter === 'selesai' ? ' di arsip selesai' : ''}.
          </p>
        )}
      </section>

      {loading ? (
        <TimelineSkeleton />
      ) : visibleTodos.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            illustration={<TasksEmptyScene className="w-60 sm:w-64" />}
            title={
              query
                ? 'Tidak ada yang cocok.'
                : filter === 'all'
                  ? 'Tidak ada tugas.'
                  : filter === 'selesai'
                    ? 'Arsip masih kosong.'
                    : 'Tidak ada tugas di bagian ini.'
            }
            body={
              query
                ? 'Coba kata kunci lain, atau hapus pencarian untuk melihat semua tugas.'
                : filter === 'all'
                  ? 'Tulis satu tugas di atas. Nanti bisa diatur tanggal dan jamnya lewat kalender.'
                  : filter === 'selesai'
                    ? 'Tugas yang sudah selesai akan muncul di sini, dikelompokkan per bulan.'
                    : 'Pilih tab lain atau tambahkan tugas baru lewat kolom di atas.'
            }
          />
        </div>
      ) : (
        <div className="scene-in scene-in-3 mt-7 space-y-8">
          {groups.map((group) => {
            const tone = groupTone(group.tone);
            const collapsed = group.collapsible && !doneOpen && !searching;
            const showCollapse = group.collapsible && !searching;

            return (
              <section key={group.id} className="relative pl-8">
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2.5 h-2.5 w-2.5 rounded-full border-2 ring-4 ring-cream ${tone.dot}`}
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[4.5px] top-8 w-px bg-line/80"
                />

                <header className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p
                      className={`text-[9px] font-semibold uppercase tracking-[0.18em] ${tone.accent}`}
                    >
                      {group.eyebrow}
                    </p>
                    <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">
                      {group.label}
                    </h2>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="text-[11px] font-medium tabular-nums text-ink-faint">
                      {group.items.length} tugas
                    </span>
                    {showCollapse && (
                      <button
                        type="button"
                        onClick={() => setDoneOpen((value) => !value)}
                        aria-expanded={!collapsed}
                        aria-label={`${collapsed ? 'Tampilkan' : 'Sembunyikan'} tugas selesai`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-faint transition hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
                      >
                        <ChevronIcon
                          className={`h-3.5 w-3.5 transition-transform ${collapsed ? '' : 'rotate-180'}`}
                        />
                      </button>
                    )}
                  </div>
                </header>

                {!collapsed &&
                  (group.id === 'done' ? (
                    <DoneArchive
                      key={`${query}|${filter}|${sort}`}
                      items={group.items}
                      schedule={schedule}
                      sort={sort}
                      query={query}
                    />
                  ) : (
                    <TaskList key={`${query}|${filter}|${sort}`} group={group} />
                  ))}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
