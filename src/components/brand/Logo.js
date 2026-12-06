import Link from 'next/link';

export function LogoMark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#E1D5F0" />
      <rect x="7" y="7" width="26" height="26" rx="8" fill="#FFFEFB" />
      <path
        d="M13.5 20.8 17.8 25.2 26.8 14.6"
        stroke="#3D6849"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30.5" cy="10.5" r="3" fill="#C7E3CC" />
    </svg>
  );
}

export default function Logo({
  href = '/',
  className = '',
  markClassName = 'h-8 w-8',
  textClassName = 'text-[1.15rem]',
  ariaLabel = 'Kiroku — kembali ke beranda',
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${className}`}
      aria-label={ariaLabel}
    >
      <LogoMark
        className={`${markClassName} shrink-0 transition-transform duration-300 group-hover:-rotate-3`}
      />
      <span className={`${textClassName} font-semibold leading-none tracking-tight text-ink`}>
        Kiroku<span className="text-mint-500">.</span>
      </span>
    </Link>
  );
}
