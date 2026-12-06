export default function ActivityChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...data.map((item) => item.count));
  const busiest = data.reduce(
    (best, item) => (item.count > best.count ? item : best),
    data[0] || { count: 0, label: '-' }
  );

  return (
    <div
      role="img"
      aria-label={`Tugas dibuat dalam 7 hari terakhir: ${data
        .map((item) => `${item.label} ${item.count}`)
        .join(', ')}.`}
    >
      <div className="relative mt-5 flex h-40 items-end gap-2 border-b border-line pb-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line/80" />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line/60" />

        {data.map((item, index) => {
          const height = item.count === 0 ? 3 : Math.max(10, (item.count / max) * 100);

          return (
            <div key={item.key || item.label} className="relative flex h-full flex-1 items-end">
              <div
                className={`chart-bar w-full rounded-t-[5px] transition-colors ${
                  item.isToday ? 'bg-mint-500' : 'bg-lilac-300'
                }`}
                style={{
                  height: `${height}%`,
                  animationDelay: `${index * 55}ms`,
                }}
              />
              {item.count > 0 && (
                <span className="absolute inset-x-0 -top-0.5 text-center text-[9px] font-semibold tabular-nums text-ink-faint">
                  {item.count}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-2">
        {data.map((item) => (
          <div key={item.key || item.label} className="flex-1 text-center">
            <span
              className={`block text-[10px] font-medium ${
                item.isToday ? 'text-mint-700' : 'text-ink-faint'
              }`}
            >
              {item.label}
            </span>
            <span className="mt-0.5 block text-[9px] tabular-nums text-ink-faint/70">
              {item.day}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
        {total === 0
          ? 'Belum ada tugas baru minggu ini.'
          : `${total} tugas dibuat. Paling ramai hari ${busiest.label}.`}
      </p>
    </div>
  );
}
