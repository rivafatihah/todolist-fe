'use client';

import { formatFullDate, formatTimeLabel } from '@/lib/calendar';

const fieldClass =
  'block w-full min-w-0 rounded-xl border border-line bg-cream/50 px-3 py-2 text-xs text-ink transition focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60';

function taskScheduleLabel(taskEntry) {
  if (!taskEntry) return '';

  const start = formatFullDate(taskEntry.startDate);
  const end = formatFullDate(taskEntry.endDate);
  const startTime = formatTimeLabel(taskEntry.startTime);
  const endTime = formatTimeLabel(taskEntry.endTime);

  if (taskEntry.startDate === taskEntry.endDate) {
    const timeRange =
      startTime && endTime
        ? `${startTime} – ${endTime}`
        : startTime || endTime;
    return timeRange ? `${start} · ${timeRange}` : start;
  }

  return `${start}${startTime ? ` · ${startTime}` : ''} – ${end}${
    endTime ? ` · ${endTime}` : ''
  }`;
}

export default function MaterialScheduleFields({
  idPrefix,
  followTask,
  onFollowTaskChange,
  startDate,
  startTime,
  endDate,
  endTime,
  onChange,
  taskEntry,
  disabled = false,
}) {
  return (
    <div className="mt-3 rounded-xl border border-line/80 bg-cream/35 p-3">
      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-soft">
        <input
          type="checkbox"
          checked={followTask}
          onChange={(event) => onFollowTaskChange(event.target.checked)}
          disabled={disabled}
          className="h-3.5 w-3.5 rounded border-line text-lilac-600 focus:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
        />
        Ikuti jadwal tugas
      </label>

      {followTask ? (
        <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
          {taskEntry
            ? `Materi memakai jadwal tugas: ${taskScheduleLabel(taskEntry)}.`
            : 'Tugas belum punya jadwal. Atur jadwal sendiri bila materi perlu tenggat.'}
        </p>
      ) : (
        <div className="mt-2.5">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                Tanggal mulai materi
              </span>
              <input
                id={`${idPrefix}-start-date`}
                type="date"
                min={taskEntry?.startDate || undefined}
                value={startDate}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange('startDate', value);
                  if (value && (!endDate || endDate < value)) {
                    onChange('endDate', value);
                  }
                }}
                disabled={disabled}
                className={`${fieldClass} mt-1`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                Jam mulai materi
              </span>
              <input
                id={`${idPrefix}-start-time`}
                type="time"
                min={
                  taskEntry?.startTime && startDate === taskEntry.startDate
                    ? taskEntry.startTime
                    : undefined
                }
                value={startTime}
                onChange={(event) => onChange('startTime', event.target.value)}
                disabled={disabled || !startDate}
                className={`${fieldClass} mt-1`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                Tanggal selesai materi
              </span>
              <input
                id={`${idPrefix}-end-date`}
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(event) => onChange('endDate', event.target.value)}
                disabled={disabled || !startDate}
                className={`${fieldClass} mt-1`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                Jam selesai materi
              </span>
              <input
                id={`${idPrefix}-end-time`}
                type="time"
                min={endDate === startDate && startTime ? startTime : undefined}
                value={endTime}
                onChange={(event) => onChange('endTime', event.target.value)}
                disabled={disabled || !startDate}
                className={`${fieldClass} mt-1`}
              />
            </label>
          </div>
          {taskEntry ? (
            <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
              Mulai materi tidak boleh sebelum jadwal tugas:{' '}
              {taskScheduleLabel(taskEntry)}.
            </p>
          ) : (
            <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
              Jadwal tugas akan otomatis mengikuti rentang jadwal materi ini.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
