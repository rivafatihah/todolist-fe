'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { clearLocalUserData } from '@/lib/local-store';
import { clearUserLibrary } from '@/lib/task-library';
import { clearSession } from '@/lib/session';
import DeleteAccountDialog from './delete-account-dialog';
import { useDashboard } from './dashboard-provider';
import PasswordField from './password-field';

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <rect x="3.5" y="7" width="9" height="6.5" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.5 7V5.5a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function ProfileView() {
  const router = useRouter();
  const {
    token,
    user,
    displayName,
    saveDisplayName,
    logout,
    notify,
  } = useDashboard();
  const [name, setName] = useState(displayName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [formSaved, setFormSaved] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!formSaved) return undefined;
    const timer = window.setTimeout(() => setFormSaved(''), 2600);
    return () => window.clearTimeout(timer);
  }, [formSaved]);

  const trimmed = name.trim();
  const changed = trimmed !== displayName;
  const hasPasswordInput = Boolean(currentPassword || newPassword || confirmPassword);
  const canSubmit = changed || hasPasswordInput;
  const localInitial = (trimmed || user?.nama || 'K').charAt(0).toUpperCase();

  function clearStatus() {
    setFormError('');
    setFormSaved('');
  }

  function showSaved(message) {
    setFormError('');
    setFormSaved(message);
  }

  function handleNameChange(event) {
    setName(event.target.value);
    clearStatus();
  }

  function handlePasswordChange(setter) {
    return (event) => {
      setter(event.target.value);
      clearStatus();
    };
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setFormSaved('');

    const passwordTouched = Boolean(currentPassword || newPassword || confirmPassword);
    if (!changed && !passwordTouched) return;

    if (passwordTouched) {
      if (!currentPassword) {
        setFormError('Password saat ini wajib diisi.');
        return;
      }

      if (newPassword.length < 6) {
        setFormError('Password baru minimal 6 karakter.');
        return;
      }

      if (newPassword !== confirmPassword) {
        setFormError('Konfirmasi password baru tidak cocok.');
        return;
      }
    }

    if (changed) {
      saveDisplayName(trimmed);
    }

    if (passwordTouched) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }

    if (changed && passwordTouched) {
      showSaved('Nama tampilan tersimpan dan password diperbarui.');
    } else if (passwordTouched) {
      showSaved('Password diperbarui.');
    } else {
      showSaved('Tersimpan di perangkat ini.');
    }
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
      <section className="scene-in mt-5 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between lg:mt-6">
        <div className="max-w-2xl">
          <h1 className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-lilac-600">
            <span className="h-px w-7 bg-lilac-400" />
            Profil
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
            Atur identitas yang tampil di ruang kerja dan perbarui keamanan akunmu.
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-danger-border bg-danger-surface text-danger-text transition hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M3.5 4.5h9M6 4.5V3.5c0-.55.45-1 1-1h2c.55 0 1 .45 1 1v1M5 4.5l.5 8.1c0 .5.4.9.9.9h3.2c.5 0 .9-.4.9-.9l.5-8.1M6.8 7v4M9.2 7v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </section>

      <div className="scene-in scene-in-1 mx-auto mt-5 max-w-5xl space-y-5">
        <section className="rounded-[24px] border border-line bg-paper p-5 sm:p-6">
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid gap-0 lg:grid-cols-2">
              <div className="min-w-0 lg:pr-8">
                <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink font-display text-2xl text-cream">
                    {localInitial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-2xl text-ink">{trimmed || user?.nama || 'Kamu'}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-faint">{user?.email || 'Email tidak tersedia'}</p>
                    <span className="mt-2 inline-flex rounded-full border border-lilac-200 bg-lilac-50 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-lilac-600">
                      Nama tampilan lokal
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint"
                    >
                      Nama tampilan
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      maxLength={80}
                      value={name}
                      onChange={handleNameChange}
                      placeholder="Nama yang ingin ditampilkan"
                      className="mt-2 w-full rounded-xl border border-line bg-cream/50 px-4 py-3 text-sm text-ink placeholder:text-ink-faint transition focus:border-lilac-400 focus:outline-none focus:ring-2 focus:ring-lilac-200"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint"
                    >
                      Email akun
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      readOnly
                      value={user?.email || '—'}
                      className="mt-2 w-full cursor-default rounded-xl border border-line bg-cream/40 px-4 py-3 text-sm text-ink-soft outline-none"
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                  Perubahan nama tampilan hanya berlaku di browser ini.
                </p>
              </div>

              <div className="mt-6 min-w-0 border-t border-line pt-6 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div className="flex items-start gap-3.5 border-b border-line pb-5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-lilac-200 bg-lilac-50 text-lilac-600">
                    <LockIcon />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lilac-600">
                      Keamanan
                    </p>
                    <h2 className="mt-1 font-display text-xl text-ink">Ubah password</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
                      Masukkan password saat ini, lalu tentukan password baru minimal 6 karakter.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <PasswordField
                    id="profile-current-password"
                    label="Password saat ini"
                    value={currentPassword}
                    onChange={handlePasswordChange(setCurrentPassword)}
                    autoComplete="current-password"
                    placeholder="Masukkan password saat ini"
                  />
                  <PasswordField
                    id="profile-new-password"
                    label="Password baru"
                    value={newPassword}
                    onChange={handlePasswordChange(setNewPassword)}
                    autoComplete="new-password"
                    placeholder="Minimal 6 karakter"
                  />
                  <PasswordField
                    id="profile-confirm-password"
                    label="Konfirmasi password baru"
                    value={confirmPassword}
                    onChange={handlePasswordChange(setConfirmPassword)}
                    autoComplete="new-password"
                    placeholder="Ulangi password baru"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              {(formError || formSaved) && (
                <p
                  role={formError ? 'alert' : 'status'}
                  className={`text-xs font-medium leading-relaxed ${
                    formError ? 'text-danger-text' : 'text-mint-700'
                  }`}
                >
                  {formError || formSaved}
                </p>
              )}
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex w-full shrink-0 items-center justify-center rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint sm:ml-auto sm:w-auto"
              >
                Simpan perubahan
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-[24px] border border-danger-border bg-danger-surface p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-danger-text">
                Zona berbahaya
              </p>
              <h2 className="mt-1 font-display text-xl text-ink">Hapus akun</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                Akun dan seluruh tugas di server akan dihapus permanen. Jadwal, nama
                tampilan, materi, serta lampiran pada perangkat ini juga dibersihkan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDeleteError('');
                setDeleteOpen(true);
              }}
              disabled={deleting}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-danger px-4 py-2.5 text-xs font-semibold text-on-danger transition hover:bg-danger-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-danger-surface disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M3.5 4.5h9M6 4.5V3.5c0-.55.45-1 1-1h2c.55 0 1 .45 1 1v1M5 4.5l.5 8.1c0 .5.4.9.9.9h3.2c.5 0 .9-.4.9-.9l.5-8.1M6.8 7v4M9.2 7v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {deleting ? 'Menghapus akun...' : 'Hapus akun permanen'}
            </button>
          </div>
        </section>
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
