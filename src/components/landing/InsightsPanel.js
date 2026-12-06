'use client';

import { useEffect, useState } from 'react';

const days = [
  { key: '2026-11-30', label: 'Sen', day: 30, count: 2 },
  { key: '2026-12-01', label: 'Sel', day: 1, count: 4 },
  { key: '2026-12-02', label: 'Rab', day: 2, count: 1 },
  { key: '2026-12-03', label: 'Kam', day: 3, count: 5 },
  { key: '2026-12-04', label: 'Jum', day: 4, count: 3 },
  { key: '2026-12-05', label: 'Sab', day: 5, count: 2 },
  { key: '2026-12-06', label: 'Min', day: 6, count: 3, today: true },
];

const done = 15;
const active = 5;

export default function InsightsPanel() {
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const max = Math.max(...days.map((day) => day.count));
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best), days[0]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const percent = Math.round((done / (done + active)) * 100);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const target = circumference - (percent / 100) * circumference;

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mint-700">
            Tujuh hari terakhir
          </p>
          <h3 className="mt-1 font-display text-xl leading-tight text-ink sm:text-2xl">
            Ritme mencatat
          </h3>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-cream/70 px-2.5 py-1 text-[9px] font-medium text-ink-faint">
          {total} tugas dibuat
        </span>
      </div>

      <div
        role="img"
        aria-label={`Tugas dibuat dalam tujuh hari: ${days
          .map((day) => `${day.label} ${day.count}`)
          .join(', ')}. Total ${total} tugas.`}
        className="mt-4"
      >
        <div className="relative flex h-32 items-end gap-1.5 border-b border-line pb-1 sm:h-36">
          <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line/80" />
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line/60" />
          {days.map((day, index) => (
            <div key={day.key} className="relative flex h-full flex-1 items-end">
              <div
                className={`chart-bar w-full rounded-t-[4px] ${
                  day.today ? 'bg-mint-500' : 'bg-lilac-300'
                }`}
                style={{
                  height: `${Math.max(10, (day.count / max) * 100)}%`,
                  animationDelay: `${index * 50}ms`,
                }}
              />
              <span className="absolute inset-x-0 -top-0.5 text-center text-[8px] font-semibold tabular-nums text-ink-faint">
                {day.count}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1.5">
          {days.map((day) => (
            <div key={day.key} className="flex-1 text-center">
              <span
                className={`block text-[9px] font-medium ${
                  day.today ? 'text-mint-700' : 'text-ink-faint'
                }`}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-t border-line pt-4">
        <div
          role="img"
          aria-label={`${done} tugas selesai dari ${done + active} tugas, ${percent} persen.`}
          className="relative h-[104px] w-[104px]"
        >
          <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="52" cy="52" r={radius} fill="none" stroke="var(--color-lilac-100)" strokeWidth="8" />
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="var(--color-mint-500)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={mounted ? target : circumference}
              className="donut-value"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl leading-none tracking-[-0.03em] text-ink">
              {percent}
              <span className="text-xs text-ink-faint">%</span>
            </span>
            <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
              selesai
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5 text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-mint-500" />
              Selesai
            </span>
            <span className="font-semibold tabular-nums text-ink">{done}</span>
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-line/70 py-1.5 text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-lilac-300" />
              Aktif
            </span>
            <span className="font-semibold tabular-nums text-ink">{active}</span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
            Paling ramai hari {busiest.label}. Dihitung dari tanggal tugas dibuat.
          </p>
        </div>
      </div>
    </div>
  );
}
