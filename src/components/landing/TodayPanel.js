'use client';

import { useState } from 'react';

const startingTasks = [
  { id: 'draft', title: 'Rapikan draf laporan', meta: 'Pekerjaan · 09.00–10.30', done: true },
  { id: 'kos', title: 'Beli kebutuhan kos', meta: 'Rumah · 16.00–17.00', done: true },
  { id: 'baca', title: 'Baca 10 halaman', meta: 'Pribadi · 19.30–20.00', done: false },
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

  const done = tasks.filter((task) => task.done).length;
  const progress = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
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

      <p className="mt-3 border-t border-dashed border-line pt-3 text-[10px] leading-relaxed text-ink-faint">
        Pratinjau saja. Tambah dan atur tugas setelah masuk ke dashboard.
      </p>
    </div>
  );
}
