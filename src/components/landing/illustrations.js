export function LeafDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 150 190"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M72 182c-2-33 1-62 16-89 12-22 31-38 47-47"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M88 96c-21-2-37-14-43-32 22-5 39 4 47 22"
        fill="#C7E3CC"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M77 120c-16 1-30-7-36-21 17-4 30 2 38 15"
        fill="#E1D5F0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M108 65c8-15 22-24 38-24-1 17-11 29-27 33"
        fill="#E1F0E3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M91 85c-2-18 6-34 22-43 7 16 2 32-12 43"
        fill="#C7E3CC"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M118 45c4-12 14-20 27-22 0 12-7 22-19 27"
        fill="#EFE8F7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="99" cy="111" r="2.4" fill="#77559F" />
      <circle cx="63" cy="142" r="2" fill="#6FAF80" />
    </svg>
  );
}

export function ScribbleUnderline({ className = '', animated = false }) {
  return (
    <svg
      viewBox="0 0 240 22"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M4 15c31-8 58-9 85-4 27 5 54 4 82-3 21-5 42-5 65-1"
        className={animated ? 'doodle-line' : undefined}
        pathLength={animated ? 1 : undefined}
        stroke="#B69DDA"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M21 20c22-4 42-4 64-1 24 3 47 1 70-3"
        className={animated ? 'doodle-line doodle-line-late' : undefined}
        pathLength={animated ? 1 : undefined}
        stroke="#C7E3CC"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NoteDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M24 28c18-7 92-10 116-4 8 2 10 8 9 18l-7 71c-1 10-6 14-16 15-26 3-79 3-102-1-9-2-12-7-11-17l4-68c1-8 2-12 7-14Z"
        fill="#FFFEFB"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path d="M42 52c19-3 46-4 72-2" stroke="#B69DDA" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M42 68c14-2 31-2 45-1" stroke="#CFBCE6" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M42 91c24-2 53-2 79 0" stroke="#E1D5F0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M42 107c12-1 23-1 34 0" stroke="#E1D5F0" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="m116 88 10 11 24-27"
        stroke="#3D6849"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M134 22c9-8 20-10 29-7" stroke="#6FAF80" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function CheckDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="80" cy="79" r="56" fill="#E1F0E3" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="80" cy="79" r="43" stroke="#FFFEFB" strokeWidth="2" strokeDasharray="3 8" />
      <path
        d="m54 80 18 18 35-39"
        stroke="#3D6849"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M122 29c8-6 15-8 23-6" stroke="#B69DDA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M27 119c-6 6-9 12-8 19" stroke="#6FAF80" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="128" cy="124" r="4" fill="#CFBCE6" />
    </svg>
  );
}

export function LockDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="35" y="66" width="90" height="68" rx="18" fill="#FFFEFB" stroke="currentColor" strokeWidth="2.4" />
      <path
        d="M55 66V51c0-18 11-29 25-29 15 0 25 11 25 29v15"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="80" cy="96" r="9" fill="#C7E3CC" stroke="#3D6849" strokeWidth="2.4" />
      <path d="M80 104v9" stroke="#3D6849" strokeWidth="3" strokeLinecap="round" />
      <path d="M21 46c8-6 15-8 23-6" stroke="#B69DDA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M120 30c9 1 16 5 20 12" stroke="#6FAF80" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function BrowserDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 150"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="12" y="18" width="176" height="116" rx="14" fill="#FFFEFB" stroke="currentColor" strokeWidth="2.3" />
      <path d="M12 45h176" stroke="currentColor" strokeWidth="2" />
      <circle cx="30" cy="32" r="3.2" fill="#CFBCE6" />
      <circle cx="42" cy="32" r="3.2" fill="#C7E3CC" />
      <circle cx="54" cy="32" r="3.2" fill="#E1D5F0" />
      <rect x="29" y="60" width="70" height="8" rx="4" fill="#E1D5F0" />
      <rect x="29" y="78" width="110" height="6" rx="3" fill="#EFE8F7" />
      <rect x="29" y="91" width="92" height="6" rx="3" fill="#EFE8F7" />
      <path d="m30 119 7 8 16-19" stroke="#3D6849" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M63 116h54" stroke="#C7E3CC" strokeWidth="3" strokeLinecap="round" />
      <path d="M160 74c8-9 16-12 26-10" stroke="#B69DDA" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function PencilDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M31 132c24 3 46 3 67-1"
        stroke="#6FAF80"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="2 10"
      />
      <path
        d="m49 113 14-47 44-44c5-5 12-5 17 0l12 12c5 5 5 12 0 17l-44 44-43 18Z"
        fill="#FFFEFB"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="m63 66 43-44 20 20-44 43-26 9 7-28Z" fill="#E1D5F0" stroke="currentColor" strokeWidth="2.1" />
      <path d="m104 24 18 18" stroke="currentColor" strokeWidth="2.1" />
      <path d="m63 66 26-9 17 17-9 11-34-19Z" fill="#C7E3CC" stroke="currentColor" strokeWidth="2.1" />
      <path d="m49 113 12-39 17 17-29 22Z" fill="#CFBCE6" />
    </svg>
  );
}

export function AsteriskDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M30 9v42M12 18l36 24M48 18 12 42" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function DottedPath({ className = '' }) {
  return (
    <svg
      viewBox="0 0 900 90"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M24 57c106-45 204-45 304-14 94 29 186 30 280 1 92-29 172-26 268 8"
        stroke="#B69DDA"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="2 12"
      />
      <path d="M838 39l38 13-34 20" stroke="#B69DDA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NoteStackDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 170"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="48" y="22" width="92" height="120" rx="12" fill="#E1D5F0" stroke="currentColor" strokeWidth="2.1" transform="rotate(7 94 82)" />
      <rect x="34" y="18" width="96" height="124" rx="12" fill="#FFFEFB" stroke="currentColor" strokeWidth="2.2" transform="rotate(-4 82 80)" />
      <path d="M55 53c17-2 35-2 53 0" stroke="#B69DDA" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M52 70c12-1 24-1 35 0" stroke="#CFBCE6" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M50 90c15-1 32-1 47 0" stroke="#EFE8F7" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M48 106c10-1 20-1 29 0" stroke="#EFE8F7" strokeWidth="2.2" strokeLinecap="round" />
      <path d="m118 91 9 10 21-24" stroke="#3D6849" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M136 140c9 6 19 8 30 5" stroke="#6FAF80" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
