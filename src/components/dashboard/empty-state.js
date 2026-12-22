export default function EmptyState({ title, body, done = false, compact = false, illustration = null }) {
  return (
    <div
      className={`flex flex-col items-center text-center ${
        compact ? 'py-7' : 'rounded-2xl border border-dashed border-line bg-paper/60 px-5 py-8'
      }`}
    >
      {illustration ?? (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-lilac-400" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 6" />
          {done ? (
            <path d="M23 32.5h18" stroke="var(--color-primary)" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <path d="m23 32.5 6.5 6.5L41 25" stroke="var(--color-primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      )}
      <p className={`${illustration ? 'mt-2' : 'mt-4'} font-display text-lg italic text-ink`}>{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-soft">{body}</p>
    </div>
  );
}
