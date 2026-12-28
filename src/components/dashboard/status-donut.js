import { STATUS_META, TODO_STATUS } from '@/lib/todo-status';

const SEGMENT_ORDER = [TODO_STATUS.SELESAI, TODO_STATUS.SEDANG, TODO_STATUS.DITUNDA, TODO_STATUS.BELUM];
const LEGEND_ORDER = [TODO_STATUS.BELUM, TODO_STATUS.SEDANG, TODO_STATUS.DITUNDA, TODO_STATUS.SELESAI];

export default function StatusDonut({ notStarted = 0, inProgress = 0, deferred = 0, done = 0 }) {
  const total = done + inProgress + deferred + notStarted;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const counts = {
    [TODO_STATUS.BELUM]: notStarted,
    [TODO_STATUS.SEDANG]: inProgress,
    [TODO_STATUS.DITUNDA]: deferred,
    [TODO_STATUS.SELESAI]: done,
  };

  const rawSegments = SEGMENT_ORDER.map((status) => ({
    status,
    value: counts[status],
  }));
  const segments = rawSegments
    .map((segment, index) => {
      const before = rawSegments
        .slice(0, index)
        .reduce((sum, item) => sum + item.value, 0);

      return {
        ...segment,
        rotation: total > 0 ? (before / total) * 360 : 0,
        length: total > 0 ? (segment.value / total) * circumference : 0,
      };
    })
    .filter((segment) => segment.value > 0);

  return (
    <div
      role="img"
      aria-label={`Status tugas: ${done} selesai dikerjakan, ${inProgress} sedang dikerjakan, ${deferred} ditunda, ${notStarted} belum dikerjakan, ${percent} persen selesai.`}
    >
      <div className="relative mx-auto mt-4 h-[152px] w-[152px]">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--color-lilac-100)"
            strokeWidth="10"
          />
          {segments.map((segment) => (
            <circle
              key={segment.status}
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={
                segment.status === TODO_STATUS.SELESAI
                  ? 'var(--color-mint-500)'
                  : segment.status === TODO_STATUS.SEDANG
                    ? 'var(--color-lilac-400)'
                    : segment.status === TODO_STATUS.DITUNDA
                      ? 'var(--color-lilac-300)'
                      : 'var(--color-lilac-200)'
              }
              strokeWidth="10"
              strokeDasharray={`${Math.max(segment.length - 2.5, 1)} ${circumference}`}
              transform={`rotate(${segment.rotation} 64 64)`}
              className="transition-[stroke-dasharray] duration-700 ease-out"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[2.6rem] leading-none tracking-[-0.04em] text-ink">
            {percent}
            <span className="text-base text-ink-faint">%</span>
          </span>
          <span className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
            selesai
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-center">
        {LEGEND_ORDER.map((status) => (
          <div key={status} className="min-w-0">
            <span className="flex items-center justify-center gap-1.5">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
              />
              <span className="font-display text-xl text-ink">{counts[status]}</span>
            </span>
            <span className="mt-0.5 block text-xs font-medium leading-snug text-ink-faint">
              {STATUS_META[status].shortLabel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
