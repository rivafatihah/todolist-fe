'use client';

import { useEffect, useState } from 'react';
import {
  MATERIAL_LIMITS,
  addMaterial,
  listMaterials,
  removeMaterial,
  updateMaterial,
} from '@/lib/task-library';
import { useDashboard } from './dashboard-provider';
import { useTaskLibrary } from './task-library-provider';

const fieldClass =
  'block w-full rounded-xl border border-line bg-cream/50 px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200';

const timestampFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatTimestamp(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return timestampFormatter.format(date);
}

function sortByUpdated(rows) {
  return [...rows].sort(
    (left, right) =>
      String(right.updatedAt).localeCompare(String(left.updatedAt)) ||
      right.id - left.id
  );
}

export default function TaskMaterials({ todo, readOnly = false }) {
  const { user, notify } = useDashboard();
  const { refreshTodoCount } = useTaskLibrary();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editJudul, setEditJudul] = useState('');
  const [editIsi, setEditIsi] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const rows = await listMaterials(todo.id);
        if (!cancelled) {
          setMaterials(rows);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Gagal memuat materi tugas.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [todo.id]);

  async function reload() {
    const rows = await listMaterials(todo.id);
    setMaterials(rows);
  }

  async function handleAdd(event) {
    event.preventDefault();

    if (readOnly || submitting) return;

    if (!isi.trim()) {
      const message = 'Isi materi tidak boleh kosong.';
      setError(message);
      notify(message, 'error', { force: true });
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const created = await addMaterial(todo.id, user, { judul, isi });
      setMaterials((prev) => sortByUpdated([created, ...prev]));
      setJudul('');
      setIsi('');
      notify('Materi ditambahkan.');
      refreshTodoCount(todo.id);
    } catch (err) {
      const message = err.message || 'Gagal menambah materi.';
      setError(message);
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(material) {
    if (readOnly) return;
    setEditingId(material.id);
    setEditJudul(material.judul || '');
    setEditIsi(material.isi || '');
    setError('');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditJudul('');
    setEditIsi('');
  }

  async function handleSaveEdit(material) {
    if (readOnly || savingId) return;

    if (!editIsi.trim()) {
      setError('Isi materi tidak boleh kosong.');
      return;
    }

    setSavingId(material.id);
    setError('');

    try {
      const updated = await updateMaterial(material.id, {
        judul: editJudul,
        isi: editIsi,
      });
      setMaterials((prev) =>
        sortByUpdated(prev.map((item) => (item.id === material.id ? updated : item)))
      );
      cancelEdit();
      notify('Materi diperbarui.');
    } catch (err) {
      const message = err.message || 'Gagal menyimpan materi.';
      setError(message);
      notify(message, 'error');
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(material) {
    if (readOnly || deletingId) return;

    setDeletingId(material.id);
    setError('');

    try {
      await removeMaterial(material.id);
      await reload();
      setConfirmId(null);
      refreshTodoCount(todo.id);
      notify('Materi dihapus.');
    } catch (err) {
      const message = err.message || 'Gagal menghapus materi.';
      setError(message);
      notify(message, 'error');
    } finally {
      setDeletingId(null);
    }
  }

  const limitReached = materials.length >= MATERIAL_LIMITS.perTodo;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs leading-relaxed text-ink-faint">
          {materials.length} dari {MATERIAL_LIMITS.perTodo} materi tersimpan di browser
          ini.
        </p>
      </div>

      {readOnly && (
        <p className="mt-3 rounded-xl border border-line bg-cream/40 px-3 py-2 text-xs leading-relaxed text-ink-soft">
          Tugas sudah selesai; materi terkunci dan hanya bisa dilihat.
        </p>
      )}

      {!readOnly &&
        (limitReached ? (
          <p className="mt-3 rounded-xl border border-lilac-200 bg-lilac-50/70 px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Batas materi tercapai. Hapus salah satu materi untuk menambah yang baru.
          </p>
        ) : (
          <form onSubmit={handleAdd} className="mt-3 rounded-2xl border border-line bg-cream/40 p-3">
            <label
              htmlFor={`material-title-${todo.id}`}
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-lilac-600"
            >
              Materi baru
            </label>
            <input
              id={`material-title-${todo.id}`}
              type="text"
              maxLength={MATERIAL_LIMITS.titleLength}
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              placeholder="Judul materi (opsional)"
              className={`${fieldClass} mt-1.5`}
            />
            <textarea
              id={`material-content-${todo.id}`}
              rows={4}
              maxLength={MATERIAL_LIMITS.contentLength}
              value={isi}
              onChange={(event) => setIsi(event.target.value)}
              placeholder="Tulis materi, rangkuman, atau langkah pengerjaan..."
              className={`${fieldClass} mt-2 resize-y`}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs tabular-nums text-ink-faint">
                {isi.length.toLocaleString('id-ID')} /{' '}
                {MATERIAL_LIMITS.contentLength.toLocaleString('id-ID')}
              </span>
              <button
                type="submit"
                disabled={submitting || !isi.trim()}
                className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint"
              >
                {submitting ? 'Menyimpan...' : 'Tambah materi'}
              </button>
            </div>
          </form>
        ))}

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-danger-text">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((item) => (
              <div key={item} className="rounded-2xl border border-line bg-paper p-3">
                <span className="block h-2.5 w-1/2 rounded-full bg-line" />
                <span className="mt-2 block h-2 w-full rounded-full bg-line/70" />
                <span className="mt-1.5 block h-2 w-3/4 rounded-full bg-line/70" />
              </div>
            ))}
          </div>
        ) : materials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-cream/30 px-4 py-6 text-center">
            <p className="text-xs font-medium text-ink-soft">Belum ada materi.</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-faint">
              {readOnly
                ? 'Tugas ini tidak memiliki materi yang tersimpan.'
                : 'Simpan rangkuman, referensi, atau catatan panjang untuk tugas ini.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {materials.map((material) => {
              const editing = !readOnly && editingId === material.id;
              const confirming = !readOnly && confirmId === material.id;

              return (
                <li
                  key={material.id}
                  className="rounded-2xl border border-line bg-paper p-3.5"
                >
                  {editing ? (
                    <div>
                      <input
                        type="text"
                        maxLength={MATERIAL_LIMITS.titleLength}
                        value={editJudul}
                        onChange={(event) => setEditJudul(event.target.value)}
                        placeholder="Judul materi (opsional)"
                        className={fieldClass}
                      />
                      <textarea
                        rows={6}
                        maxLength={MATERIAL_LIMITS.contentLength}
                        value={editIsi}
                        onChange={(event) => setEditIsi(event.target.value)}
                        className={`${fieldClass} mt-2 resize-y`}
                      />
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs tabular-nums text-ink-faint">
                          {editIsi.length.toLocaleString('id-ID')} /{' '}
                          {MATERIAL_LIMITS.contentLength.toLocaleString('id-ID')}
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(material)}
                            disabled={savingId === material.id || !editIsi.trim()}
                            className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-lilac-600 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {savingId === material.id ? 'Menyimpan...' : 'Simpan'}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={savingId === material.id}
                            className="rounded-full px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-lilac-50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-semibold text-ink">
                            {material.judul || 'Materi tanpa judul'}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-faint">
                            Diperbarui {formatTimestamp(material.updatedAt)}
                          </p>
                        </div>
                        {!readOnly && !confirming && (
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEdit(material)}
                              className="rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(material.id)}
                              className="rounded-full border border-danger-border bg-danger-surface px-2.5 py-1 text-xs font-semibold text-danger-text transition hover:border-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                            >
                              Hapus
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-ink-soft">
                        {material.isi}
                      </p>

                      {confirming && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-surface px-3 py-2">
                          <p className="text-xs font-medium text-danger-text">
                            Hapus materi ini?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleDelete(material)}
                              disabled={deletingId === material.id}
                              className="rounded-full bg-danger px-3 py-1.5 text-xs font-semibold text-on-danger transition hover:bg-danger-hover disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {deletingId === material.id ? 'Menghapus...' : 'Hapus'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              disabled={deletingId === material.id}
                              className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
