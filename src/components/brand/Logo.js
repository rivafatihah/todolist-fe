'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function LogoMark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="1" y="1" width="38" height="38" rx="11" fill="var(--color-lilac-200)" />
      <rect x="7" y="7" width="26" height="26" rx="8" fill="var(--color-paper)" />
      <path
        d="M13.5 20.8 17.8 25.2 26.8 14.6"
        stroke="var(--color-primary)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30.5" cy="10.5" r="3" fill="var(--color-mint-200)" />
    </svg>
  );
}

export default function Logo({
  href = '/',
  className = '',
  markClassName = 'h-8 w-8',
  textClassName = 'text-[1.15rem]',
  ariaLabel = 'Kiroku — kembali ke beranda',
  onClick,
}) {
  const pathname = usePathname();

  const handleClick = (event) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      pathname !== '/' ||
      href !== '/'
    ) {
      return;
    }

    event.preventDefault();
    if (window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`group inline-flex items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${className}`}
      aria-label={ariaLabel}
    >
      <LogoMark
        className={`${markClassName} shrink-0 transition-[width,height,transform] duration-300 ease-out motion-reduce:transition-none group-hover:-rotate-3`}
      />
      <span className={`${textClassName} font-semibold leading-none tracking-tight text-ink transition-[font-size] duration-300 ease-out motion-reduce:transition-none`}>
        Kiroku<span className="text-mint-700">.</span>
      </span>
    </Link>
  );
}
