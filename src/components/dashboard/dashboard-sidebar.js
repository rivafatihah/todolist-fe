'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  { href: '/dashboard', label: 'Ringkasan', icon: HomeIcon },
  { href: '/dashboard/tugas', label: 'Tugas', icon: TasksIcon },
  { href: '/dashboard/kalender', label: 'Kalender', icon: CalendarIcon },
];

const CREATE_HREF = '/dashboard/tugas/baru';

function HomeIcon({ active }) {
  if (active) {
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M10 2.6a1 1 0 0 1 .66.25l7 6.1a1 1 0 0 1 .34.75v7.1c0 .66-.54 1.2-1.2 1.2h-4.6V13.2a.7.7 0 0 0-.7-.7H8.5a.7.7 0 0 0-.7.7V18H3.2c-.66 0-1.2-.54-1.2-1.2V9.7a1 1 0 0 1 .34-.75l7-6.1a1 1 0 0 1 .66-.25Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M3 9.5 10 3.4l7 6.1v7a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 16.5v-7Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8 17.3v-4.2a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8v4.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TasksIcon({ active }) {
  if (active) {
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="4.2" fill="currentColor" />
        <path
          d="m6.5 10.2 2.3 2.3 4.7-4.8"
          stroke="var(--color-lilac-200)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="14"
        height="14"
        rx="4.2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="m6.5 10.2 2.3 2.3 4.7-4.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon({ active }) {
  if (active) {
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
        <rect x="3" y="4.2" width="14" height="12.8" rx="3.2" fill="currentColor" />
        <path
          d="M6.5 2.8v2.4M13.5 2.8v2.4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M3 8.2h14" stroke="var(--color-lilac-200)" strokeWidth="1.4" />
        <circle cx="7" cy="11.8" r="1" fill="var(--color-lilac-200)" />
        <circle cx="10" cy="11.8" r="1" fill="var(--color-lilac-200)" />
        <circle cx="13" cy="11.8" r="1" fill="var(--color-lilac-200)" />
        <circle cx="7" cy="14.4" r="1" fill="var(--color-lilac-200)" />
        <circle cx="10" cy="14.4" r="1" fill="var(--color-lilac-200)" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="4.2"
        width="14"
        height="12.8"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M6.5 2.8v2.4M13.5 2.8v2.4M3 8.2h14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="7" cy="11.8" r="0.9" fill="currentColor" />
      <circle cx="10" cy="11.8" r="0.9" fill="currentColor" />
      <circle cx="13" cy="11.8" r="0.9" fill="currentColor" />
      <circle cx="7" cy="14.4" r="0.9" fill="currentColor" />
      <circle cx="10" cy="14.4" r="0.9" fill="currentColor" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M10 4.2v11.6M4.2 10h11.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SidebarToggleIcon({ expanded }) {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect
        x="2.8"
        y="3.2"
        width="14.4"
        height="13.6"
        rx="3.4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M7.6 3.2v13.6" stroke="currentColor" strokeWidth="1.6" />
      {expanded ? (
        <path
          d="m13.6 7.8-2.2 2.2 2.2 2.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="m11.2 7.8 2.2 2.2-2.2 2.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="m5 5 10 10M15 5 5 15"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function isCurrent(pathname, href) {
  if (href === '/dashboard') return pathname === '/dashboard';

  if (href === '/dashboard/tugas') {
    return (
      pathname === '/dashboard/tugas' ||
      (pathname.startsWith('/dashboard/tugas/') && !pathname.startsWith(CREATE_HREF))
    );
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarLink({
  href,
  label,
  icon: Icon,
  active = false,
  expanded,
  variant = 'nav',
  onNavigate,
}) {
  const create = variant === 'create';
  const iconClassName = create
    ? `bg-primary text-on-primary group-hover:bg-primary-hover ${
        active ? 'ring-2 ring-primary/40 ring-offset-2 ring-offset-cream' : ''
      }`
    : active
      ? 'bg-lilac-200 text-lilac-700'
      : 'text-ink-soft group-hover:bg-lilac-50 group-hover:text-ink';

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex h-11 w-full items-center rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 ${
        expanded ? 'justify-start gap-3' : 'justify-center'
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] transition-colors duration-200 motion-reduce:transition-none ${iconClassName}`}
      >
        <Icon active={active} />
      </span>
      <span
        className={`min-w-0 flex-1 truncate text-sm font-semibold transition-colors ${
          active ? 'text-ink' : 'text-ink-soft group-hover:text-ink'
        } ${expanded ? '' : 'hidden'}`}
      >
        {label}
      </span>
      {!expanded && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[calc(100%+0.95rem)] top-1/2 z-[70] hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold leading-none text-cream shadow-[0_14px_32px_-16px_rgba(43,36,51,0.7)] group-hover:flex group-focus-visible:flex"
        >
          {label}
        </span>
      )}
    </Link>
  );
}

function SidebarItems({ expanded, pathname, onNavigate }) {
  const createActive = pathname === CREATE_HREF || pathname.startsWith(`${CREATE_HREF}/`);

  return (
    <nav aria-label="Navigasi dashboard" className="flex flex-1 flex-col gap-1 px-3 py-3">
      <SidebarLink
        href={CREATE_HREF}
        label="Tugas baru"
        icon={PlusIcon}
        active={createActive}
        expanded={expanded}
        variant="create"
        onNavigate={onNavigate}
      />
      <div className="my-2 h-px bg-line/80" aria-hidden="true" />
      {navigation.map((item) => (
        <SidebarLink
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.icon}
          active={isCurrent(pathname, item.href)}
          expanded={expanded}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

export default function DashboardSidebar({
  expanded,
  onToggleExpanded,
  mobileOpen,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const toggleLabel = expanded ? 'Ciutkan sidebar' : 'Buka sidebar';

  return (
    <>
      <aside
        id="dashboard-sidebar"
        aria-label="Sidebar"
        className={`sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-line/90 bg-cream/95 backdrop-blur-md lg:flex ${
          expanded ? 'w-[232px]' : 'w-16'
        }`}
      >
        <div className="flex h-[72px] shrink-0 items-center border-b border-line/90 px-3">
          <div
            className={`flex w-full items-center ${
              expanded ? 'justify-between' : 'justify-center'
            }`}
          >
            {expanded && (
              <span className="pl-1 text-xs font-semibold uppercase tracking-[0.18em] text-ink-faint">
                Menu
              </span>
            )}
            <div className="group relative">
              <button
                type="button"
                onClick={onToggleExpanded}
                aria-label={toggleLabel}
                aria-expanded={expanded}
                aria-controls="dashboard-sidebar"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] text-ink-soft transition-colors hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                <SidebarToggleIcon expanded={expanded} />
              </button>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[calc(100%+0.95rem)] top-1/2 z-[70] hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold leading-none text-cream shadow-[0_14px_32px_-16px_rgba(43,36,51,0.7)] group-hover:flex group-focus-within:flex"
              >
                {toggleLabel}
              </span>
            </div>
          </div>
        </div>

        <SidebarItems expanded={expanded} pathname={pathname} />
      </aside>

      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 z-[55] bg-black/45 backdrop-blur-[2px] lg:hidden"
          />
          <aside
            id="dashboard-sidebar-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi dashboard"
            className="sidebar-drawer-in fixed inset-y-0 left-0 z-[60] flex w-72 max-w-[calc(100vw-2.5rem)] flex-col border-r border-line bg-cream shadow-[24px_0_60px_-30px_rgba(43,36,51,0.45)] lg:hidden"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line/90 px-5">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-faint">
                Navigasi
              </span>
              <button
                type="button"
                autoFocus
                onClick={onCloseMobile}
                aria-label="Tutup navigasi"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-ink/25 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
              >
                <CloseIcon />
              </button>
            </div>

            <SidebarItems expanded pathname={pathname} onNavigate={onCloseMobile} />
          </aside>
        </>
      )}
    </>
  );
}
