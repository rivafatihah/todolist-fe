export default function StatusDonut({ done = 0, active = 0 }) {
  const total = done + active;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div
      role="img"
      aria-label={`Status tugas: ${done} selesai, ${active} aktif, ${percent} persen selesai.`}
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
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--color-mint-500)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="donut-value"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[2.6rem] leading-none tracking-[-0.04em] text-ink">
            {percent}
            <span className="text-base text-ink-faint">%</span>
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
            selesai
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 text-center">
        <div>
          <span className="block font-display text-xl text-ink">{done}</span>
          <span className="text-[10px] font-medium text-ink-faint">Selesai</span>
        </div>
        <div className="border-l border-line">
          <span className="block font-display text-xl text-ink">{active}</span>
          <span className="text-[10px] font-medium text-ink-faint">Aktif</span>
        </div>
      </div>
    </div>
  );
}
