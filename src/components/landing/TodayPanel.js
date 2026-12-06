'use client';

import { useId, useRef, useState } from 'react';

const startingTasks = [
  { id: 'draft', title: 'Rapikan draf laporan', meta: 'Pekerjaan · 10.00', done: true },
  { id: 'kos', title: 'Beli kebutuhan kos', meta: 'Rumah · sore', done: true },
  { id: 'baca', title: 'Baca 10 halaman', meta: 'Pribadi · malam', done: false },
  { id: 'balas', title: 'Balas pesan Bu Rina', meta: 'Kampus · besok', done: false },
];

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="task-check h-3 w-3" fill="none" aria-hidden="true">
      <path
        d="m3.4 8.3 3 3 6.2-6.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TodayPanel() {
  const [tasks, setTasks] = useState(startingTasks);
  const [draft, setDraft] = useState('');
  const [adding, setAdding] = useState(false);
  const inputId = useId();
  const nextId = useRef(0);

  const done = tasks.filter((task) => task.done).length;
  const progress = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
  }

  function addTask(event) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;

    nextId.current += 1;
    setTasks((current) => [
      ...current,
      { id: `baru-${nextId.current}`, title, meta: 'Baru · belum dijadwalkan', done: false },
    ]);
    setDraft('');
    setAdding(false);
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
            Hari ini
          </p>
          <h3 className="mt-1 font-display text-2xl leading-tight text-ink">Minggu, 6 Desember</h3>
        </div>
        <span className="shrink-0 rounded-full border border-mint-200 bg-mint-50 px-2.5 py-1 text-[10px] font-semibold text-mint-700">
          {done} / {tasks.length}
        </span>
      </div>

      <div className="mt-4">
        <div className="h-1.5 overflow-hidden rounded-full bg-lilac-100" aria-hidden="true">
          <div
            className="h-full rounded-full bg-mint-500 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-[10px] text-ink-faint">
          {tasks.length === 0 ? 'Belum ada tugas.' : `${progress}% tugas hari ini selesai.`}
        </p>
      </div>

      <ul className="mt-2 divide-y divide-line/70">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-start gap-3 py-2.5">
            <label className="relative mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center">
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleTask(task.id)}
                aria-label={`Tandai "${task.title}" sebagai ${task.done ? 'belum selesai' : 'selesai'}`}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lilac-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper ${
                  task.done
                    ? 'border-mint-700 bg-mint-700 text-white'
                    : 'border-ink/25 bg-paper'
                }`}
              >
                {task.done && <CheckIcon />}
              </span>
            </label>
            <span className="min-w-0 flex-1">
              <span
                className={`block text-[13px] font-medium leading-snug transition-colors ${
                  task.done
                    ? 'text-ink-faint line-through decoration-mint-500/70'
                    : 'text-ink'
                }`}
              >
                {task.title}
              </span>
              <span className="mt-0.5 block text-[10px] text-ink-faint">{task.meta}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-3 border-t border-dashed border-line pt-3">
        {adding ? (
          <form onSubmit={addTask} className="flex items-center gap-2">
            <label htmlFor={inputId} className="sr-only">
              Judul tugas baru
            </label>
            <input
              id={inputId}
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Tulis tugas baru..."
              className="min-w-0 flex-1 rounded-full border border-line bg-cream/70 px-3 py-1.5 text-xs text-ink placeholder:text-ink-faint/80 focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="rounded-full bg-ink px-3 py-1.5 text-[10px] font-semibold text-cream transition hover:bg-lilac-600 disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint"
            >
              Tambah
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setDraft('');
              }}
              className="rounded-full px-2 py-1.5 text-[10px] font-medium text-ink-faint transition hover:text-ink"
            >
              Batal
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            Tambah tugas
          </button>
        )}
      </div>
    </div>
  );
}
