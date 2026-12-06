'use client';

import { useId, useMemo, useRef, useState } from 'react';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const FULL_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const DEMO_TODAY_KEY = '2026-12-06';
const DEMO_MONTH = new Date(2026, 11, 1);

const startingTasks = {
  '2026-12-06': [
    { id: 'draft', title: 'Rapikan draf laporan', done: true },
    { id: 'kos', title: 'Beli kebutuhan kos', done: false },
    { id: 'baca', title: 'Baca 10 halaman', done: false },
  ],
  '2026-12-08': [
    { id: 'revisi', title: 'Kirim revisi bab 3', done: false },
    { id: 'kutipan', title: 'Cek kutipan halaman 42', done: false },
  ],
  '2026-12-11': [{ id: 'presentasi', title: 'Latihan presentasi', done: false }],
  '2026-12-15': [
    { id: 'bayar', title: 'Bayar tagihan listrik', done: false },
    { id: 'stok', title: 'Cek stok dapur', done: false },
  ],
  '2026-12-20': [{ id: 'jalan', title: 'Jalan pagi', done: false }],
};

function keyOf(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function monthLabel(date) {
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function fullDayLabel(key) {
  const date = parseKey(key);
  return `${FULL_DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

function buildMatrix(cursor) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    return {
      date,
      key: keyOf(date),
      inMonth: date.getMonth() === first.getMonth(),
    };
  });
}

function MonthArrow({ direction }) {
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

export default function CalendarPanel({ compact = false }) {
  const [cursor, setCursor] = useState(DEMO_MONTH);
  const [selectedKey, setSelectedKey] = useState(DEMO_TODAY_KEY);
  const [tasks, setTasks] = useState(startingTasks);
  const [draft, setDraft] = useState('');
  const gridRef = useRef(null);
  const nextId = useRef(0);
  const inputId = useId();

  const matrix = useMemo(() => buildMatrix(cursor), [cursor]);
  const selectedTasks = tasks[selectedKey] || [];
  const doneCount = selectedTasks.filter((task) => task.done).length;

  function moveMonth(amount) {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + amount, 1);
    setCursor(next);
    setSelectedKey(keyOf(next));
  }

  function jumpToToday() {
    setCursor(DEMO_MONTH);
    setSelectedKey(DEMO_TODAY_KEY);
  }

  function selectDay(cell) {
    setSelectedKey(cell.key);

    if (!cell.inMonth) {
      setCursor(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
    }
  }

  function handleDayKeys(event, cell) {
    const offsets = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const offset = offsets[event.key];

    if (!offset) return;

    event.preventDefault();

    const next = new Date(cell.date.getFullYear(), cell.date.getMonth(), cell.date.getDate() + offset);
    const nextKey = keyOf(next);

    setSelectedKey(nextKey);

    if (next.getMonth() !== cursor.getMonth() || next.getFullYear() !== cursor.getFullYear()) {
      setCursor(new Date(next.getFullYear(), next.getMonth(), 1));
    }

    window.requestAnimationFrame(() => {
      gridRef.current?.querySelector(`[data-day="${nextKey}"]`)?.focus();
    });
  }

  function toggleTask(id) {
    setTasks((current) => ({
      ...current,
      [selectedKey]: (current[selectedKey] || []).map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      ),
    }));
  }

  function addTask(event) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;

    nextId.current += 1;
    setTasks((current) => ({
      ...current,
      [selectedKey]: [
        ...(current[selectedKey] || []),
        { id: `baru-${nextId.current}`, title, done: false },
      ],
    }));
    setDraft('');
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
            Kalender
          </p>
          <h3 className="mt-1 font-display text-xl leading-tight text-ink sm:text-2xl">
            {monthLabel(cursor)}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={jumpToToday}
            className="rounded-full border border-line bg-cream/70 px-2.5 py-1.5 text-[10px] font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink/20 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <MonthArrow direction="left" />
          </button>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            aria-label="Bulan berikutnya"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink/20 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <MonthArrow direction="right" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="pb-1 text-center text-[8px] font-semibold uppercase tracking-[0.1em] text-ink-faint"
          >
            {day}
          </span>
        ))}
      </div>

      <div ref={gridRef} className="grid grid-cols-7 gap-1">
        {matrix.map((cell) => {
          const items = tasks[cell.key] || [];
          const selected = selectedKey === cell.key;
          const today = cell.key === DEMO_TODAY_KEY;

          return (
            <button
              key={cell.key}
              type="button"
              data-day={cell.key}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectDay(cell)}
              onKeyDown={(event) => handleDayKeys(event, cell)}
              aria-pressed={selected}
              aria-label={`${fullDayLabel(cell.key)}, ${items.length} tugas`}
              className={`group relative flex flex-col rounded-lg border p-1 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
                compact ? 'min-h-[40px]' : 'min-h-[52px] sm:min-h-[64px] sm:p-1.5'
              } ${
                selected
                  ? 'border-ink bg-ink text-cream'
                  : cell.inMonth
                    ? 'border-line/70 bg-paper text-ink hover:border-lilac-300 hover:bg-lilac-50/60'
                    : 'border-transparent bg-cream/50 text-ink-faint hover:border-line hover:bg-paper'
              }`}
            >
              <span className="flex items-center justify-between gap-1">
                <span
                  className={`flex h-4 min-w-4 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums sm:h-5 sm:min-w-5 sm:text-[11px] ${
                    today
                      ? selected
                        ? 'bg-mint-300 text-ink'
                        : 'bg-mint-100 text-mint-700'
                      : ''
                  }`}
                >
                  {cell.date.getDate()}
                </span>
                {!compact && items.length > 0 && (
                  <span
                    className={`rounded-full px-1 py-0.5 text-[7px] font-semibold tabular-nums sm:text-[8px] ${
                      selected ? 'bg-cream/15 text-cream/80' : 'bg-lilac-50 text-lilac-600'
                    }`}
                  >
                    {items.length}
                  </span>
                )}
              </span>

              {!compact && (
                <span className="mt-1 hidden min-w-0 flex-1 flex-col gap-0.5 sm:flex">
                  {items.slice(0, 2).map((task) => (
                    <span
                      key={task.id}
                      className={`truncate text-[7px] leading-tight ${
                        selected
                          ? 'text-cream/70'
                          : task.done
                            ? 'text-ink-faint line-through'
                            : 'text-ink-soft'
                      }`}
                    >
                      {task.title}
                    </span>
                  ))}
                  {items.length > 2 && (
                    <span className={`text-[7px] ${selected ? 'text-cream/50' : 'text-ink-faint'}`}>
                      +{items.length - 2} lagi
                    </span>
                  )}
                </span>
              )}

              <span className={`mt-auto flex gap-0.5 pt-1 ${compact ? '' : 'sm:hidden'}`}>
                {items.slice(0, 3).map((task) => (
                  <span
                    key={task.id}
                    className={`h-1 w-1 rounded-full ${
                      selected ? 'bg-mint-300' : task.done ? 'bg-lilac-200' : 'bg-lilac-400'
                    }`}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        {compact ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/60 px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                {selectedKey === DEMO_TODAY_KEY ? 'Hari ini' : 'Jadwal hari'}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-ink">
                {selectedTasks.length === 0
                  ? 'Belum ada tugas di tanggal ini.'
                  : `${selectedTasks.length} tugas · ${doneCount} selesai`}
              </p>
            </div>
            <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border border-lilac-200 bg-lilac-50 px-1.5 font-display text-sm text-lilac-600">
              {selectedTasks.length}
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  {selectedKey === DEMO_TODAY_KEY ? 'Hari ini' : 'Jadwal hari'}
                </p>
                <h4 className="mt-1 font-display text-lg leading-tight text-ink">
                  {fullDayLabel(selectedKey)}
                </h4>
              </div>
              <span className="flex h-8 min-w-8 items-center justify-center rounded-full border border-lilac-200 bg-lilac-50 px-2 font-display text-base text-lilac-600">
                {selectedTasks.length}
              </span>
            </div>

            {selectedTasks.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-line bg-cream/60 px-3 py-4 text-center text-[11px] text-ink-faint">
                Belum ada tugas di tanggal ini.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-line/70">
                {selectedTasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-2.5 py-2">
                    <label className="relative mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                        aria-label={`Tandai "${task.title}" sebagai ${task.done ? 'belum selesai' : 'selesai'}`}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lilac-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper ${
                          task.done
                            ? 'border-mint-700 bg-mint-700 text-white'
                            : 'border-ink/25 bg-paper'
                        }`}
                      >
                        {task.done && (
                          <svg viewBox="0 0 16 16" className="task-check h-2.5 w-2.5" fill="none">
                            <path
                              d="m3.4 8.3 3 3 6.2-6.5"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                    </label>
                    <span
                      className={`min-w-0 text-[11.5px] leading-snug ${
                        task.done
                          ? 'text-ink-faint line-through decoration-mint-500/70'
                          : 'text-ink'
                      }`}
                    >
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={addTask}
              className="mt-2 flex items-center gap-2 rounded-full border border-line bg-cream/60 py-1 pl-2.5 pr-1"
            >
              <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-lilac-600" fill="none" aria-hidden="true">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <label htmlFor={inputId} className="sr-only">
                Tambah tugas pada tanggal terpilih
              </label>
              <input
                id={inputId}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Tambah tugas di tanggal ini"
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[11px] text-ink placeholder:text-ink-faint/80 focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-[9px] font-semibold text-cream transition hover:bg-lilac-600 disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint"
              >
                Tambah
              </button>
            </form>

            {doneCount > 0 && (
              <p className="mt-2 text-[9px] text-mint-700">{doneCount} tugas selesai di hari ini.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
