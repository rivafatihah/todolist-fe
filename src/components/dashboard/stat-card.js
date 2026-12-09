const tones = {
  ink: 'border-ink/10 bg-paper',
  neutral: 'border-line bg-cream/60',
  mint: 'border-mint-200 bg-mint-50/70',
  lilac: 'border-lilac-200 bg-lilac-50/70',
  rose: 'border-rose-200 bg-rose-50/70',
};

const dots = {
  ink: 'bg-ink',
  neutral: 'bg-ink/25',
  mint: 'bg-mint-500',
  lilac: 'bg-lilac-400',
  rose: 'bg-rose-400',
};

export default function StatCard({ label, value, meta, tone = 'ink' }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${tones[tone] || tones.ink}`}>
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${dots[tone] || dots.ink}`} />
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
          {label}
        </p>
      </div>
      <p className="mt-3 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink">
        {value}
      </p>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">{meta}</p>
    </div>
  );
}
