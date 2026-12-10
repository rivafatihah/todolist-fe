'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { clearLocalUserData } from '@/lib/local-store';
import { clearUserLibrary } from '@/lib/task-library';
import { clearSession } from '@/lib/session';
import DeleteAccountDialog from './delete-account-dialog';
import { useDashboard } from './dashboard-provider';

export default function ProfileView() {
  const router = useRouter();
  const {
    token,
    user,
    displayName,
    profileName,
    stats,
    todos,
    schedule,
    saveDisplayName,
    logout,
    notify,
  } = useDashboard();
  const [name, setName] = useState(displayName);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const trimmed = name.trim();
  const changed = trimmed !== displayName;
  const localInitial = (trimmed || user?.nama || 'K').charAt(0).toUpperCase();
  const localScheduleCount = todos.filter((todo) => Boolean(schedule?.[todo.id])).length;

  function handleSubmit(event) {
    event.preventDefault();
    saveDisplayName(trimmed);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  }

  async function handleDeleteAccount() {
    if (deleting) return;

    setDeleting(true);
    setDeleteError('');

    try {
      await apiRequest('/api/auth/me', {
        method: 'DELETE',
        token,
      });

      clearLocalUserData(user);
      await clearUserLibrary(user).catch(() => {});
      notify('Akun berhasil dihapus. Sampai jumpa.', 'success', {
        force: true,
        duration: 3200,
      });
      setDeleteOpen(false);

      window.setTimeout(() => {
        clearSession();
        router.replace('/login');
      }, 1500);
    } catch (err) {
      const message = err?.message || 'Gagal menghapus akun.';
      setDeleting(false);
      setDeleteError(message);
      notify(message, 'error');
    }
  }

  return (
    <>
      <section className="scene-in mt-6 flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between lg:mt-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-lilac-600">
            <span className="h-px w-7 bg-lilac-400" />
            Profil
          </p>
          <h1 className="mt-3 font-display text-[2.3rem] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[3rem]">
            Kenalan sedikit <span className="italic text-lilac-600">lagi.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
            Atur nama yang tampil di ruang kerja. Data akun tetap aman di server; nama
            tampilan ini disimpan di perangkatmu.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={logout}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
          >
            Keluar akun
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M6 3H3.5v10H6M9.5 5.5 12 8l-2.5 2.5M5.5 8H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              setDeleteError('');
              setDeleteOpen(true);
            }}
            aria-label="Buka dialog hapus akun"
            title="Hapus akun permanen"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50/70 text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M3.5 4.5h9M6 4.5V3.5c0-.55.45-1 1-1h2c.55 0 1 .45 1 1v1M5 4.5l.5 8.1c0 .5.4.9.9.9h3.2c.5 0 .9-.4.9-.9l.5-8.1M6.8 7v4M9.2 7v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </section>

      <div className="scene-in scene-in-1 mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <section className="rounded-[24px] border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-4 border-b border-line pb-5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink font-display text-2xl text-cream">
              {localInitial}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-2xl text-ink">{trimmed || user?.nama || 'Kamu'}</p>
              <p className="mt-0.5 truncate text-xs text-ink-faint">{user?.email || 'Email tidak tersedia'}</p>
              <span className="mt-2 inline-flex rounded-full border border-lilac-200 bg-lilac-50 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-lilac-600">
                Nama tampilan lokal
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5">
            <label htmlFor="profile-name" className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Nama tampilan
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nama yang ingin ditampilkan"
              className="mt-2 w-full rounded-xl border border-line bg-cream/50 px-4 py-3 text-sm text-ink placeholder:text-ink-faint/80 transition focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200"
            />
            <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
              Kosongkan untuk kembali memakai nama dari akun. Perubahan hanya berlaku di
              browser ini dan tidak mengubah data server.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">Email akun</p>
                <p className="mt-2 truncate rounded-xl border border-line bg-cream/40 px-4 py-3 text-sm text-ink-soft">
                  {user?.email || '—'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">Password</p>
                <p className="mt-2 rounded-xl border border-line bg-cream/40 px-4 py-3 text-sm text-ink-soft">
                  ••••••••
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={!changed}
                className="rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint"
              >
                Simpan nama
              </button>
              {saved && <span className="text-[11px] font-medium text-mint-700">Tersimpan di perangkat ini.</span>}
            </div>
          </form>

          <div className="mt-6 rounded-xl border border-line bg-cream/50 px-4 py-3 text-[11px] leading-relaxed text-ink-faint">
            Email dan password tidak dapat diubah dari halaman ini karena backend belum
            menyediakan endpoint profil. Hubungi pengelola aplikasi jika perlu bantuan akun.
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-[24px] border border-line bg-paper p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mint-700">
              Ringkasan akun
            </p>
            <h2 className="mt-1 font-display text-xl text-ink">Jejak mencatat</h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-line bg-cream/40 p-3">
                <p className="font-display text-3xl text-ink">{stats.total}</p>
                <p className="mt-1 text-[10px] text-ink-faint">Semua tugas</p>
              </div>
              <div className="rounded-xl border border-mint-200 bg-mint-50/70 p-3">
                <p className="font-display text-3xl text-mint-700">{stats.doneCount}</p>
                <p className="mt-1 text-[10px] text-ink-faint">Selesai</p>
              </div>
              <div className="rounded-xl border border-lilac-200 bg-lilac-50/70 p-3">
                <p className="font-display text-3xl text-lilac-600">{stats.activeCount}</p>
                <p className="mt-1 text-[10px] text-ink-faint">Aktif</p>
              </div>
              <div className="rounded-xl border border-line bg-cream/40 p-3">
                <p className="font-display text-3xl text-ink">{localScheduleCount}</p>
                <p className="mt-1 text-[10px] text-ink-faint">Jadwal lokal</p>
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-line bg-lilac-50/60 p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-600">
              Catatan data
            </p>
            <h2 className="mt-1 font-display text-xl text-ink">Yang tersimpan di mana</h2>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-ink-soft">
              <li className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                Judul, catatan, dan status tugas tersimpan di server lewat akunmu.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lilac-400" />
                Tanggal, jam jadwal, nama tampilan, materi, dan lampiran hanya
                tersimpan di browser ini.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                Menghapus akun akan menghapus data akun dan tugas di database MySQL
                secara permanen, termasuk materi dan lampiran lokal di browser ini.
              </li>
            </ul>
            <Link
              href="/dashboard"
              className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-lilac-600 transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
            >
              Kembali ke ringkasan
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </section>

          <section className="rounded-[24px] border border-rose-200 bg-rose-50/50 p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-rose-600">
              Zona berbahaya
            </p>
            <h2 className="mt-1 font-display text-xl text-ink">Hapus akun</h2>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Akun dan seluruh tugas di server akan dihapus permanen. Jadwal, nama
              tampilan, materi, serta lampiran pada perangkat ini juga dibersihkan.
            </p>
            <button
              type="button"
              onClick={() => {
                setDeleteError('');
                setDeleteOpen(true);
              }}
              disabled={deleting}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 focus-visible:ring-offset-rose-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M3.5 4.5h9M6 4.5V3.5c0-.55.45-1 1-1h2c.55 0 1 .45 1 1v1M5 4.5l.5 8.1c0 .5.4.9.9.9h3.2c.5 0 .9-.4.9-.9l.5-8.1M6.8 7v4M9.2 7v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {deleting ? 'Menghapus akun...' : 'Hapus akun permanen'}
            </button>
          </section>

          {profileName && (
            <p className="px-1 text-[10px] leading-relaxed text-ink-faint">
              Nama tampilan lokal aktif: {profileName}
            </p>
          )}
        </div>
      </div>

      <DeleteAccountDialog
        open={deleteOpen}
        email={user?.email || ''}
        deleting={deleting}
        error={deleteError}
        onConfirm={handleDeleteAccount}
        onCancel={() => {
          if (deleting) return;
          setDeleteOpen(false);
          setDeleteError('');
        }}
      />
    </>
  );
}