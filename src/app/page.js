import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import Navbar from '@/components/landing/Navbar';
import ProductPreview from '@/components/landing/ProductPreview';
import CalendarPanel from '@/components/landing/CalendarPanel';
import HeroIllustration from '@/components/landing/HeroIllustration';
import { HeroDoodles, HeroMascot } from '@/components/landing/HeroDecor';
import InsightsPanel from '@/components/landing/InsightsPanel';
import Reveal from '@/components/landing/Reveal';

export const metadata = {
  title: { absolute: 'Kiroku — Catat tugas, beresin harimu' },
  description:
    'Kiroku membantu mencatat tugas, mengatur tanggal di kalender, dan melihat ritme harian tanpa bikin kepala penuh.',
};

const faqs = [
  {
    question: 'Apakah Kiroku gratis?',
    answer:
      'Gratis untuk dipakai. Cukup buat akun, lalu mulai mencatat tugas pertamamu.',
  },
  {
    question: 'Apakah jadwal kalender tersinkron antar-perangkat?',
    answer:
      'Belum. Tanggal, jam, dan nama tampilan disimpan di browser perangkat ini. Judul, catatan, dan status tugas tetap tersimpan di akunmu di server.',
  },
  {
    question: 'Apakah orang lain bisa melihat tugas saya?',
    answer:
      'Tidak. Setiap akun hanya bisa mengakses daftar tugasnya sendiri, jadi catatanmu tetap milikmu.',
  },
  {
    question: 'Bisa ganti email, password, atau menghapus akun?',
    answer:
      'Ganti email dan password belum tersedia dari aplikasi ini. Menghapus akun bisa dilakukan di halaman Profil; seluruh tugas di server ikut terhapus permanen.',
  },
  {
    question: 'Perlu install aplikasi?',
    answer:
      'Tidak perlu. Kiroku dibuka lewat browser di laptop, tablet, atau HP.',
  },
  {
    question: 'Bagaimana kalau lupa password?',
    answer:
      'Fitur reset mandiri belum tersedia. Sementara ini, hubungi pengelola aplikasi untuk bantuan.',
  },
];

const steps = [
  {
    title: 'Daftar',
    body: 'Cukup nama, email, dan password. Nggak ada proses verifikasi yang bikin nunggu.',
  },
  {
    title: 'Tulis',
    body: 'Satu baris untuk satu tugas. Beri tanggal kalau perlu; kalau belum, biarkan tetap tercatat.',
  },
  {
    title: 'Centang',
    body: 'Tandai selesai saat beres. Progres dan arsip ikut rapi tanpa harus menghapus apa pun.',
  },
];

function ArrowIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3.5 9h10M9.5 5l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TinyCalendar() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function TinyCheck() {
  return (
    <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
      <path d="m3.4 8.3 3 3 6.2-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Eyebrow({ index, children }) {
  return (
    <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-lilac-600">
      <span className="font-display text-sm italic tracking-normal text-lilac-400">{index}</span>
      <span className="h-px w-7 bg-lilac-400" />
      {children}
    </p>
  );
}

function CaptureArtifact() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-line bg-cream/70 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-mint-500" />
          Tugas baru
        </span>
        <span>01 / 03</span>
      </div>
      <p className="mt-3 font-display text-lg leading-snug text-ink">Kirim revisi bab 3</p>
      <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
        Catatan: cek kutipan halaman 42 sebelum dikirim.
      </p>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-line pt-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2 py-1 text-[9px] text-ink-faint">
          <TinyCalendar /> 8 Des
        </span>
        <span className="rounded-full bg-ink px-3 py-1 text-[9px] font-semibold text-cream">Simpan</span>
      </div>
    </div>
  );
}

function ScheduleArtifact() {
  const week = [
    { label: 'Sen', date: 7 },
    { label: 'Sel', date: 8, selected: true, tasks: 2 },
    { label: 'Rab', date: 9 },
    { label: 'Kam', date: 10, tasks: 1 },
    { label: 'Jum', date: 11 },
    { label: 'Sab', date: 12 },
    { label: 'Min', date: 13 },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-line bg-lilac-50/70 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
        <span>Desember 2026</span>
        <span>Minggu ini</span>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {week.map((day) => (
          <div
            key={day.date}
            className={`rounded-md border px-0.5 py-1.5 text-center ${
              day.selected
                ? 'border-ink bg-ink text-cream'
                : day.tasks
                  ? 'border-lilac-200 bg-paper text-ink'
                  : 'border-transparent text-ink-faint'
            }`}
          >
            <p className="text-[7px] font-semibold uppercase tracking-[0.08em]">{day.label}</p>
            <p className="mt-0.5 text-[11px] font-semibold tabular-nums">{day.date}</p>
            <span
              className={`mx-auto mt-1 block h-1 w-1 rounded-full ${
                day.selected ? 'bg-mint-300' : day.tasks ? 'bg-lilac-400' : 'bg-transparent'
              }`}
            />
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-line bg-paper px-3 py-2">
        <p className="text-[10px] font-medium text-ink">2 tugas · Selasa</p>
        <p className="mt-0.5 truncate text-[10px] text-ink-faint">Kirim revisi bab 3</p>
      </div>
    </div>
  );
}

function DoneArtifact() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-line bg-mint-50/60 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-mint-700">
        <span>Hari ini</span>
        <span>2 / 3</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mint-100">
        <div className="h-full w-2/3 rounded-full bg-mint-500" />
      </div>
      <ul className="mt-3 space-y-2 text-[11px]">
        <li className="flex items-center gap-2 text-ink-faint line-through decoration-mint-500/70">
          <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-mint-700 text-white">
            <TinyCheck />
          </span>
          Rapikan draf laporan
        </li>
        <li className="flex items-center gap-2 text-ink-faint line-through decoration-mint-500/70">
          <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-mint-700 text-white">
            <TinyCheck />
          </span>
          Beli kebutuhan kos
        </li>
        <li className="flex items-center gap-2 text-ink">
          <span className="h-4 w-4 rounded-[4px] border border-ink/25 bg-paper" />
          Baca 10 halaman
        </li>
      </ul>
    </div>
  );
}

const features = [
  {
    index: '01',
    title: 'Catat yang mengganjal.',
    body:
      'Satu baris untuk satu hal. Tambahkan catatan kalau perlu, lalu biarkan daftar itu menampung sisanya.',
    artifact: <CaptureArtifact />,
  },
  {
    index: '02',
    title: 'Beri tanggal, bukan tekanan.',
    body:
      'Atur rentang tanggal dan jam lewat kalender. Tugas tanpa tanggal tetap muncul dari tanggal dibuat.',
    artifact: <ScheduleArtifact />,
  },
  {
    index: '03',
    title: 'Centang, lalu rehat.',
    body:
      'Tandai selesai satu per satu. Progresnya kelihatan, arsipnya tetap rapi, dan kepala bisa berhenti mengingat.',
    artifact: <DoneArtifact />,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-cream"
      >
        Lewati ke konten
      </a>

      <noscript>
        <style>{'.reveal{opacity:1 !important;transform:none !important;}'}</style>
      </noscript>

      <Navbar />

      <main id="konten">
        <section className="relative overflow-hidden border-b border-line bg-hero-cream">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(90%_75%_at_50%_-10%,rgba(230,224,237,0.9)_0%,rgba(230,224,237,0.45)_36%,rgba(250,248,245,0)_72%)]"
          />
          <HeroDoodles />

          <div className="landing-container relative z-10 px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 py-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-faint sm:text-[10px]">
              <span>Kiroku / Catatan harian</span>
              <span className="hidden md:inline">Tulis — atur — centang</span>
              <span>Edisi 01 / 2026</span>
            </div>
          </div>

          <div className="relative">
            <div className="landing-container relative z-10 px-5 sm:px-8">
              <div className="mx-auto max-w-4xl pt-12 text-center sm:pt-16 lg:pt-20">
                <div className="hero-fade relative z-10 mb-1 flex justify-center sm:mb-1 sm:justify-end sm:pr-[6%] lg:pr-[11%]">
                  <span className="inline-flex -rotate-3 items-center gap-1.5 rounded-full border border-forest bg-sage px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.01em] text-moss shadow-[0_2px_0_rgba(59,82,67,0.16)] sm:text-[11px]">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                      <path
                        d="M8 1.5c.4 3.3 1.6 4.5 4.9 4.9-3.3.4-4.5 1.6-4.9 4.9-.4-3.3-1.6-4.5-4.9-4.9C6.4 6 7.6 4.8 8 1.5Z"
                        fill="#8C6BB1"
                      />
                    </svg>
                    Gratis &amp; tanpa ribet
                  </span>
                </div>

                <div className="overflow-hidden pb-2">
                  <h1 className="hero-mask font-display text-[1.7rem] font-medium leading-[1.02] tracking-[-0.04em] text-charcoal min-[380px]:text-[2rem] min-[420px]:text-[2.4rem] sm:text-[3.2rem] md:text-[3.6rem] lg:text-[4rem] xl:text-[4.4rem]">
                    <span className="block whitespace-nowrap">
                      Beresin <span className="italic text-lavender">satu-satu.</span>
                    </span>
                    <span className="mt-1 block whitespace-nowrap">Kepala tetap lega.</span>
                  </h1>
                </div>

                <p className="hero-fade hero-fade-2 mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-charcoal/70 sm:text-base">
                  Tulis yang mengganjal, taruh tanggalnya, lalu centang saat beres. Kiroku
                  menyimpan sisanya supaya kamu bisa fokus ke satu hal dulu.
                </p>

                <div className="hero-fade hero-fade-3 mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7">
                  <div className="relative">
                    <Link
                      href="/register"
                      className="group inline-flex translate-y-0 items-center justify-center gap-2.5 rounded-full bg-forest py-3.5 pl-7 pr-12 text-sm font-semibold text-paper shadow-[0_5px_0_#24352A] transition-[transform,box-shadow] duration-150 ease-out hover:translate-y-[2px] hover:shadow-[0_3px_0_#24352A] active:translate-y-[5px] active:shadow-[0_0_0_#24352A] focus:outline-none focus-visible:ring-2 focus-visible:ring-lavender focus-visible:ring-offset-2 focus-visible:ring-offset-hero-cream"
                    >
                      Mulai mencatat
                      <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    <HeroMascot className="pointer-events-none absolute -bottom-4 -right-3 h-11 w-11 drop-shadow-[0_4px_8px_rgba(36,53,42,0.18)] sm:-bottom-6 sm:-right-5 sm:h-16 sm:w-16" />
                  </div>
                  <a
                    href="#fitur"
                    className="group inline-flex items-center justify-center gap-2 rounded-full border border-forest/25 bg-paper/60 px-5 py-3.5 text-sm font-semibold text-charcoal transition hover:border-forest/45 hover:bg-sage/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-lavender focus-visible:ring-offset-2 focus-visible:ring-offset-hero-cream"
                  >
                    Lihat Isinya
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-forest/20 bg-paper/80 transition-transform duration-300 group-hover:translate-y-0.5">
                      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                        <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </a>
                </div>

                <p className="hero-fade hero-fade-4 mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] font-medium text-charcoal/55 lg:text-[11px]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-forest" />
                    Gratis
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-lavender" />
                    Tanpa install
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-sage ring-1 ring-forest/25" />
                    Cukup daftar
                  </span>
                </p>
              </div>

              <div
                className="animate-rise relative z-10 mx-auto mt-10 max-w-3xl pb-10 sm:mt-12 xl:pb-[19rem]"
                style={{ animationDelay: '140ms' }}
              >
                <ProductPreview />
              </div>
            </div>

            <div
              aria-hidden="true"
              className="relative z-0 -mt-4 h-[clamp(260px,55vw,440px)] overflow-hidden xl:hidden"
            >
              <HeroIllustration variant="mobile" className="h-full w-full" />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-[min(38.75vw,760px)] xl:block"
            >
              <HeroIllustration className="h-full w-full" />
            </div>
          </div>
        </section>

        <section id="fitur" className="landing-container px-5 py-16 sm:px-8 lg:py-24">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <Eyebrow index="01">Alat harian</Eyebrow>
              <h2 className="mt-3 font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.5rem] lg:text-[2.9rem]">
                Tiga hal kecil. <span className="italic text-lilac-600">Banyak yang beres.</span>
              </h2>
            </div>
            <p className="max-w-md text-[13px] leading-relaxed text-ink-soft lg:text-sm">
              Nggak perlu sistem rumit. Catat, beri tanggal, lalu centang. Semua yang
              penting tetap kelihatan tanpa bikin layar penuh tombol.
            </p>
          </Reveal>

          <div className="mt-12 border-t border-line">
            {features.map((feature, index) => (
              <Reveal key={feature.index} delay={index * 70}>
                <article className="group grid gap-6 border-b border-line py-8 md:grid-cols-[3.5rem_minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-center md:gap-10 lg:py-10">
                  <span className="font-display text-5xl italic leading-none text-lilac-300 transition-colors group-hover:text-lilac-400 lg:text-6xl">
                    {feature.index}
                  </span>
                  <div>
                    <h3 className="font-display text-[1.55rem] leading-tight text-ink lg:text-[1.75rem]">
                      {feature.title}
                    </h3>
                    <p className="mt-2.5 max-w-md text-[13px] leading-relaxed text-ink-soft lg:text-sm">
                      {feature.body}
                    </p>
                  </div>
                  <div className="md:pl-4">{feature.artifact}</div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section
          id="kalender"
          className="relative overflow-hidden border-y border-ink bg-ink text-cream"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-6 top-10 hidden font-display text-[10rem] italic leading-none text-cream/[0.045] lg:block"
          >
            02
          </span>

          <div className="relative landing-container px-5 py-16 sm:px-8 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-16">
              <Reveal>
                <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-mint-300">
                  <span className="font-display text-sm italic tracking-normal text-mint-300/70">02</span>
                  <span className="h-px w-7 bg-mint-300/70" />
                  Kalender
                </p>
                <h2 className="mt-4 font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.025em] text-cream sm:text-[2.5rem] lg:text-[2.9rem]">
                  Tanggalnya jelas. <span className="italic text-mint-300">Kepalanya nggak menebak.</span>
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/65">
                  Buka kalender, pilih tanggal, lihat tugas hari itu lengkap dengan jam
                  mulai dan selesai. Tambah, ubah, atau hapus tanpa pindah halaman.
                </p>

                <ul className="mt-6 space-y-3 border-t border-cream/15 pt-5 text-[13px] leading-relaxed text-cream/70">
                  <li className="flex gap-3">
                    <span className="mt-2 h-px w-4 shrink-0 bg-mint-300" />
                    Navigasi bulan dan kembali ke hari ini.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-px w-4 shrink-0 bg-mint-300" />
                    Tugas tanpa tanggal tetap muncul dari tanggal dibuat.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 h-px w-4 shrink-0 bg-mint-300" />
                    Peringatan untuk tugas yang sudah lewat jadwal.
                  </li>
                </ul>

                <p className="mt-6 max-w-sm border-l-2 border-mint-300/50 pl-3 text-[11px] leading-relaxed text-cream/45">
                  Catatan jujur: tanggal dan jam jadwal disimpan di browser ini, jadi
                  belum tersinkron antar-perangkat.
                </p>
              </Reveal>

              <Reveal delay={120}>
                <div className="rounded-[28px] bg-cream p-2 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]">
                  <div className="rounded-[22px] border border-line bg-paper p-4 text-ink sm:p-5">
                    <CalendarPanel />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="wawasan" className="landing-container px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
            <Reveal>
              <Eyebrow index="03">Wawasan</Eyebrow>
              <h2 className="mt-3 font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.5rem] lg:text-[2.9rem]">
                Ritme kelihatan. <span className="italic text-lilac-600">Daftar jadi masuk akal.</span>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">
                Grafik aktivitas tujuh hari, rasio selesai, dan tugas yang lewat
                jadwal—semuanya dari data yang benar-benar tersimpan.
              </p>

              <dl className="mt-7 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
                <div className="bg-paper p-3 sm:p-4">
                  <dt className="text-[8px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                    Aktivitas
                  </dt>
                  <dd className="mt-1.5 font-display text-xl text-ink">7 hari</dd>
                </div>
                <div className="bg-paper p-3 sm:p-4">
                  <dt className="text-[8px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                    Sumber
                  </dt>
                  <dd className="mt-1.5 font-display text-xl text-ink">Tanggal dibuat</dd>
                </div>
                <div className="bg-paper p-3 sm:p-4">
                  <dt className="text-[8px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                    Status
                  </dt>
                  <dd className="mt-1.5 font-display text-xl text-ink">Centang</dd>
                </div>
              </dl>

              <p className="mt-5 max-w-md border-l-2 border-lilac-200 pl-3 text-[11px] leading-relaxed text-ink-faint">
                Kami tidak menampilkan grafik waktu penyelesaian karena data itu belum
                tersedia. Yang tampil hanya yang tercatat: tanggal dibuat dan status selesai.
              </p>
            </Reveal>

            <Reveal delay={100}>
              <div className="rounded-[26px] border border-line bg-paper p-4 shadow-[0_30px_70px_-50px_rgba(43,36,51,0.55)] sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  <span>Wawasan minggu ini</span>
                  <span>Data contoh</span>
                </div>
                <InsightsPanel />
              </div>
            </Reveal>
          </div>
        </section>

        <section id="cara-kerja" className="border-y border-line bg-paper">
          <div className="landing-container px-5 py-16 sm:px-8 lg:py-20">
            <Reveal className="max-w-2xl">
              <Eyebrow index="04">Cara kerja</Eyebrow>
              <h2 className="mt-3 font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.5rem] lg:text-[2.9rem]">
                Mulai dari satu baris. <span className="italic text-lilac-600">Sisanya mengikuti.</span>
              </h2>
            </Reveal>

            <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="bg-paper p-6 transition-colors hover:bg-cream/60 lg:p-8">
                  <span className="font-display text-4xl italic leading-none text-lilac-300">
                    0{index + 1}
                  </span>
                  <h3 className="mt-5 font-display text-xl text-ink lg:text-2xl">{step.title}</h3>
                  <p className="mt-2.5 max-w-xs text-[13px] leading-relaxed text-ink-soft">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="landing-container px-5 py-16 sm:px-8 lg:py-20">
          <Reveal className="grid gap-6 lg:grid-cols-[6rem_minmax(0,1fr)] lg:gap-10">
            <span
              aria-hidden="true"
              className="font-display text-[5.5rem] leading-[0.65] text-lilac-200 lg:text-[7rem]"
            >
              “
            </span>
            <figure className="border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <blockquote className="max-w-3xl font-display text-[1.7rem] leading-[1.2] tracking-[-0.02em] text-ink sm:text-[2.1rem] lg:text-[2.5rem]">
                Produktif bukan berarti sibuk terus. Kadang, cukup tahu{' '}
                <span className="italic text-lilac-600">apa yang harus dibereskan hari ini.</span>
              </blockquote>
              <figcaption className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
                Catatan kecil dari Kiroku
              </figcaption>
            </figure>
          </Reveal>
        </section>

        <section id="faq" className="border-t border-line bg-paper">
          <div className="landing-container px-5 py-16 sm:px-8 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <Eyebrow index="05">FAQ</Eyebrow>
                <h2 className="mt-3 max-w-md font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.5rem] lg:text-[2.35rem]">
                  Sebelum mulai, mungkin ini yang kamu tanya.
                </h2>
                <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink-soft lg:text-sm">
                  Termasuk soal data yang tersimpan di mana. Kami usahakan jawabannya jelas.
                </p>
              </div>

              <div className="border-t border-line">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group border-b border-line py-4 lg:py-5">
                    <summary className="flex items-center justify-between gap-6 rounded-md py-0.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400">
                      <span className="text-sm font-medium text-ink transition-colors group-hover:text-lilac-600 lg:text-[15px]">
                        {faq.question}
                      </span>
                      <span className="faq-icon flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft">
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                          <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </span>
                    </summary>
                    <p className="faq-answer mt-3 max-w-xl pr-10 text-[13px] leading-relaxed text-ink-soft lg:text-sm">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden border-y border-ink bg-ink text-cream">
          <div aria-hidden="true" className="editorial-grid pointer-events-none absolute inset-0" />
          <div className="relative landing-container px-5 py-16 sm:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
              <div>
                <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-mint-300">
                  <span className="h-px w-7 bg-mint-300/70" />
                  Mulai dari satu tugas
                </p>
                <h2 className="mt-4 font-display text-[2rem] font-medium leading-[1.04] tracking-[-0.025em] text-cream sm:text-[2.5rem] lg:text-[2.9rem]">
                  Masih ada yang mengganjal?{' '}
                  <span className="italic text-mint-300">Taruh di Kiroku dulu.</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream/65">
                  Nggak perlu nunggu semangat datang. Kadang, mencatat satu hal kecil
                  sudah cukup bikin langkah berikutnya kelihatan.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/register"
                    className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-mint-300 px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-mint-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-200 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  >
                    Mulai mencatat
                    <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-full border border-cream/25 px-5 py-3.5 text-sm font-semibold text-cream transition hover:border-cream/50 hover:bg-cream/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-200"
                  >
                    Sudah punya akun? Masuk
                  </Link>
                </div>
              </div>

              <div className="border-t border-cream/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-cream/40">
                  Yang kamu dapat
                </p>
                <ul className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-cream/65">
                  <li className="flex gap-2.5">
                    <span className="mt-2 h-px w-3 shrink-0 bg-mint-300/60" />
                    Daftar tugas per akun, tanpa campur tangan orang lain.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-2 h-px w-3 shrink-0 bg-mint-300/60" />
                    Kalender untuk mengatur tanggal dan melihat beban hari.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-2 h-px w-3 shrink-0 bg-mint-300/60" />
                    Ringkasan progres, arsip, dan wawasan tujuh hari.
                  </li>
                </ul>
                <p className="mt-5 text-[10px] text-cream/35">
                  Gratis. Tanpa install. Cukup browser.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-cream">
        <div className="landing-container px-5 py-12 sm:px-8 lg:py-14">
          <div className="grid gap-10 sm:grid-cols-[1.1fr_0.9fr] lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <div className="max-w-xs">
              <Logo markClassName="h-9 w-9" textClassName="text-[1.3rem]" />
              <p className="mt-3 text-[13px] leading-relaxed text-ink-soft lg:text-sm">
                Tempat tugas harian. Catat, beri tanggal, kerjakan, beresin.
              </p>
              <p className="mt-4 text-[10px] leading-relaxed text-ink-faint">
                Dibuat untuk tugas harian, bukan untuk bikin sibuk.
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Jelajahi
              </p>
              <ul className="mt-3 flex flex-col gap-2.5 text-[13px] lg:text-sm">
                <li><a href="#fitur" className="text-ink-soft transition hover:text-ink">Fitur</a></li>
                <li><a href="#kalender" className="text-ink-soft transition hover:text-ink">Kalender</a></li>
                <li><a href="#wawasan" className="text-ink-soft transition hover:text-ink">Wawasan</a></li>
                <li><a href="#cara-kerja" className="text-ink-soft transition hover:text-ink">Cara kerja</a></li>
                <li><a href="#faq" className="text-ink-soft transition hover:text-ink">FAQ</a></li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Akun
              </p>
              <ul className="mt-3 flex flex-col gap-2.5 text-[13px] lg:text-sm">
                <li><Link href="/login" className="text-ink-soft transition hover:text-ink">Masuk</Link></li>
                <li><Link href="/register" className="text-ink-soft transition hover:text-ink">Daftar</Link></li>
                <li><Link href="/dashboard" className="text-ink-soft transition hover:text-ink">Dashboard</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-[10px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
            <p>Kiroku — catatan harian.</p>
            <p>Tanggal dan jam jadwal tersimpan lokal di perangkat.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
