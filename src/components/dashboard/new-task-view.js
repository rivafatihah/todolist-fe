'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatFullDate, todayKey } from '@/lib/calendar';
import NewTaskForm from './new-task-form';

const ORIGINS = {
  tugas: {
    href: '/dashboard/tugas',
    backLabel: 'Kembali ke daftar tugas',
  },
  kalender: {
    href: '/dashboard/kalender',
    backLabel: 'Kembali ke kalender',
  },
};

export default function NewTaskView({ initialDate = '', from = 'tugas' }) {
  const router = useRouter();
  const origin = from === 'kalender' ? 'kalender' : 'tugas';
  const { href, backLabel } = ORIGINS[origin];
  const defaultDate = initialDate && initialDate >= todayKey() ? initialDate : '';

  function handleCreated() {
    router.replace(href);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <section className="scene-in mt-5 border-b border-line pb-4 lg:mt-6">
        <Link
          href={href}
          className="inline-flex items-center gap-2 text-xs font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
        >
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
            <path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {backLabel}
        </Link>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-5">
          <h1 className="flex shrink-0 items-center gap-3 pt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-lilac-600">
            <span className="h-px w-7 bg-lilac-400" />
            Tugas baru
          </h1>
          {defaultDate && (
            <p className="max-w-3xl text-sm leading-relaxed text-ink-soft">
              Tanggal mulai sudah diisi dari kalender: {formatFullDate(defaultDate)}. Lengkapi
              detail lainnya sebelum menyimpan.
            </p>
          )}
        </div>
      </section>

      <section className="scene-in scene-in-1 mt-4 rounded-[24px] border border-line bg-paper p-4 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)] sm:p-5">
        <NewTaskForm
          defaultDate={defaultDate}
          onCreated={handleCreated}
          cancelHref={href}
        />
      </section>
    </div>
  );
}
