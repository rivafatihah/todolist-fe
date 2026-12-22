import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import ThemeMenu from '@/components/theme/theme-menu';
import {
  AsteriskDoodle,
  LeafDoodle,
  NoteStackDoodle,
  ScribbleUnderline,
} from '@/components/landing/illustrations';

export const metadata = {
  title: 'Akun',
};

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative hidden overflow-hidden bg-lilac-100 p-9 lg:flex lg:flex-col xl:p-12">
        <div className="dot-grid absolute -right-10 -top-10 h-52 w-52 rounded-full opacity-60" />
        <AsteriskDoodle className="absolute right-12 top-12 h-7 w-7 text-mint-500/60" />

        <Logo className="relative z-10 w-fit" />

        <div className="auth-copy relative z-10 my-auto py-8">
          <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-lilac-600">
            <span className="h-px w-6 bg-lilac-400" />
            Tarik napas dulu
          </p>
          <h2 className="mt-4 font-display text-[2.15rem] font-medium leading-[1.05] tracking-[-0.025em] text-ink xl:text-[2.4rem]">
            Satu tugas dulu,{' '}
            <span className="relative inline-block italic text-lilac-600">
              lalu satu lagi.
              <ScribbleUnderline className="absolute -bottom-1.5 left-0 w-32" />
            </span>
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft 2xl:max-w-md">
            Nggak semua hal harus selesai hari ini. Catat yang paling dekat, kerjakan
            pelan-pelan, dan biarkan sisanya menunggu.
          </p>

          <div className="mt-7 max-w-sm rotate-[-1deg] rounded-xl border border-line bg-paper/85 p-4 2xl:max-w-md">
            <p className="font-display text-base italic leading-snug text-ink">
              “Kepala itu tempat berpikir, bukan tempat menyimpan daftar.”
            </p>
            <p className="mt-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-faint">
              Catatan dari Kiroku
            </p>
          </div>
        </div>

        <div className="relative z-10 h-20">
          <NoteStackDoodle className="absolute bottom-0 right-8 w-24 -rotate-3" />
        </div>

        <LeafDoodle className="absolute -bottom-16 right-36 w-36 text-ink-soft/60" />
      </aside>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Logo className="w-fit lg:hidden" />
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <ThemeMenu />
            <Link
              href="/"
              aria-label="Kembali ke beranda"
              title="Kembali ke beranda"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper/60 px-2.5 py-2 text-xs font-medium text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:px-3"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden sm:inline">Kembali ke beranda</span>
            </Link>
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center px-5 pb-12 pt-2 sm:px-8 lg:px-10 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
