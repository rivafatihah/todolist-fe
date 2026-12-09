const FOREST = '#3B5243';
const SAGE = '#DCE5DE';
const LAVENDER = '#8C6BB1';
const LAVENDER_PALE = '#E6E0ED';
const PAPER = '#FFFEFB';

function Sparkle({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false" className={className}>
      <path
        d="M18 3c.8 7.7 3.6 10.5 11.3 11.3C21.6 15.1 18.8 17.9 18 25.6 17.2 17.9 14.4 15.1 6.7 14.3 14.4 13.5 17.2 10.7 18 3Z"
        fill={LAVENDER}
      />
      <path
        d="M31 24c.4 3.8 1.8 5.2 5.6 5.6-3.8.4-5.2 1.8-5.6 5.6-.4-3.8-1.8-5.2-5.6-5.6 3.8-.4 5.2-1.8 5.6-5.6Z"
        fill={LAVENDER_PALE}
      />
    </svg>
  );
}

function CheckSticker({ className = '' }) {
  return (
    <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" focusable="false" className={className}>
      <g transform="rotate(-7 26 26)">
        <rect x="4" y="4" width="44" height="44" rx="14" fill={SAGE} stroke={FOREST} strokeWidth="2" />
        <path
          d="m15 27 7 7 15-17"
          stroke={FOREST}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="43" cy="9" r="3" fill={LAVENDER} />
      </g>
    </svg>
  );
}

function LeafSprig({ className = '' }) {
  return (
    <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" focusable="false" className={className}>
      <path d="M26 47c-2-15 0-27 8-39" stroke={FOREST} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M26 22C15 22 9 15 8 5c11 0 18 5 18 17Z"
        fill={SAGE}
        stroke={FOREST}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M29 31c11 0 18-6 20-15-11 0-18 5-20 15Z"
        fill={LAVENDER_PALE}
        stroke={FOREST}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M23 38c-9 1-15-3-18-11 9-1 15 2 18 11Z"
        fill={SAGE}
        stroke={FOREST}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 60 60" fill="none" aria-hidden="true" focusable="false" className={className}>
      <g transform="rotate(-6 30 30)">
        <rect x="7" y="12" width="46" height="41" rx="10" fill={PAPER} stroke={FOREST} strokeWidth="2" />
        <path d="M7 24h46" stroke={FOREST} strokeWidth="2" />
        <path d="M19 7v9M41 7v9" stroke={LAVENDER} strokeWidth="3" strokeLinecap="round" />
        <rect x="15" y="31" width="9" height="9" rx="2.5" fill={SAGE} />
        <rect x="29" y="31" width="9" height="9" rx="2.5" fill={LAVENDER_PALE} />
        <rect x="43" y="31" width="4" height="9" rx="2" fill={LAVENDER} opacity="0.55" />
        <path d="M15 46h17" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
      </g>
    </svg>
  );
}

function ClockDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" focusable="false" className={className}>
      <g transform="rotate(5 26 26)">
        <circle cx="26" cy="28" r="16" fill={PAPER} stroke={FOREST} strokeWidth="2" />
        <path
          d="M26 19v9l6 3.5"
          stroke={LAVENDER}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M13 9l4 4M39 9l-4 4" stroke={FOREST} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="26" cy="28" r="1.8" fill={FOREST} />
        <path d="M17 48h18" stroke={SAGE} strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function SquiggleDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 56 24" fill="none" aria-hidden="true" focusable="false" className={className}>
      <path
        d="M2 15c7-11 13-11 20 0s13 11 20 0 8-6 12 0"
        stroke={LAVENDER}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 hidden h-[34rem] overflow-hidden lg:block"
    >
      <div className="absolute left-[4%] top-[7.25rem] -rotate-12 opacity-90">
        <div
          className="doodle-settle"
          style={{ '--doodle-delay': '360ms', '--doodle-shift': '-10px', '--doodle-tilt': '-6deg' }}
        >
          <Sparkle className="h-8 w-8 xl:h-10 xl:w-10" />
        </div>
      </div>

      <div className="absolute left-[6%] top-[18.5rem] rotate-3">
        <div
          className="doodle-settle"
          style={{ '--doodle-delay': '480ms', '--doodle-shift': '-12px', '--doodle-tilt': '4deg' }}
        >
          <CalendarDoodle className="h-11 w-11 xl:h-14 xl:w-14" />
        </div>
      </div>

      <div className="absolute left-[3.5%] top-[28.5rem] -rotate-6 opacity-80">
        <div
          className="doodle-settle"
          style={{ '--doodle-delay': '640ms', '--doodle-shift': '-8px', '--doodle-tilt': '-3deg' }}
        >
          <LeafSprig className="h-10 w-10 xl:h-12 xl:w-12" />
        </div>
      </div>

      <div className="absolute right-[4.5%] top-[8.25rem] rotate-6">
        <div
          className="doodle-settle"
          style={{ '--doodle-delay': '420ms', '--doodle-shift': '-12px', '--doodle-tilt': '5deg' }}
        >
          <ClockDoodle className="h-10 w-10 xl:h-12 xl:w-12" />
        </div>
      </div>

      <div className="absolute right-[7%] top-[17.5rem] -rotate-6">
        <div
          className="doodle-settle"
          style={{ '--doodle-delay': '560ms', '--doodle-shift': '-10px', '--doodle-tilt': '-5deg' }}
        >
          <CheckSticker className="h-10 w-10 xl:h-12 xl:w-12" />
        </div>
      </div>

      <div className="absolute right-[3%] top-[27.5rem] rotate-2 opacity-75">
        <div
          className="doodle-settle"
          style={{ '--doodle-delay': '700ms', '--doodle-shift': '-6px', '--doodle-tilt': '2deg' }}
        >
          <SquiggleDoodle className="h-7 w-10 xl:h-9 xl:w-12" />
        </div>
      </div>
    </div>
  );
}

export function HeroMascot({ className = '' }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" focusable="false" className={className}>
      <g transform="rotate(-6 40 40)">
        <path
          d="M21 13h25l13 13v25a9 9 0 0 1-9 9H21a9 9 0 0 1-9-9V22a9 9 0 0 1 9-9Z"
          fill={SAGE}
          stroke={FOREST}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M46 13v13h13Z"
          fill={PAPER}
          stroke={FOREST}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="38" r="2.2" fill={FOREST} />
        <circle cx="41" cy="38" r="2.2" fill={FOREST} />
        <path d="M30 45c2.6 2.6 6.2 2.6 8.8 0" stroke={FOREST} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="43" r="2.4" fill={LAVENDER} opacity="0.35" />
        <circle cx="47" cy="43" r="2.4" fill={LAVENDER} opacity="0.35" />
        <circle cx="62" cy="62" r="13" fill={LAVENDER} stroke={PAPER} strokeWidth="3" />
        <path
          d="m56 62 4 4 8-9"
          stroke={PAPER}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
