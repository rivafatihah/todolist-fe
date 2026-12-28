'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_LIMITS,
  addAttachment,
  formatFileSize,
  getAttachmentBlob,
  listAttachments,
  removeAttachment,
} from '@/lib/task-library';
import { useDashboard } from './dashboard-provider';
import { useTaskLibrary } from './task-library-provider';

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
});

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return dateFormatter.format(date);
}

function PaperclipIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="m6.2 8.8 3.4-3.4a2 2 0 1 1 2.8 2.8l-4.6 4.6a3 3 0 0 1-4.2-4.2l4.4-4.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DownloadIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M8 3v7M5 7.5 8 10.5l3-3M3.5 12.5h9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8h5.6l.7-8M6.5 7v3M9.5 7v3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EyeIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M2.5 8s2-3.5 5.5-3.5S13.5 8 13.5 8s-2 3.5-5.5 3.5S2.5 8 2.5 8Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle cx="8" cy="8" r="1.6" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

async function buildPreviewUrls(rows) {
  const urls = {};

  await Promise.all(
    rows
      .filter((row) => row.kind === 'image')
      .map(async (row) => {
        try {
          const blob = await getAttachmentBlob(row.id);
          if (blob) urls[row.id] = URL.createObjectURL(blob);
        } catch {
          return;
        }
      })
  );

  return urls;
}

function AttachmentActions({
  attachment,
  busy,
  onPreview,
  onDownload,
  onDelete,
  canDelete = true,
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      {attachment.kind === 'image' && (
        <button
          type="button"
          onClick={() => onPreview(attachment.id)}
          disabled={busy}
          title="Lihat gambar"
          aria-label={`Lihat gambar "${attachment.name}"`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <EyeIcon />
        </button>
      )}
      <button
        type="button"
        onClick={() => onDownload(attachment)}
        disabled={busy}
        title="Unduh"
        aria-label={`Unduh "${attachment.name}"`}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <DownloadIcon />
      </button>
      {canDelete && (
        <button
          type="button"
          onClick={() => onDelete(attachment.id)}
          disabled={busy}
          title="Hapus"
          aria-label={`Hapus "${attachment.name}"`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-danger-border bg-danger-surface text-danger-text transition hover:border-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-50"
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
}

function ConfirmDelete({ attachment, deleting, onConfirm, onCancel }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-surface px-2.5 py-1.5">
      <p className="text-xs font-medium text-danger-text">Hapus file ini?</p>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => onConfirm(attachment)}
          disabled={deleting}
          className="rounded-full bg-danger px-2.5 py-1 text-xs font-semibold text-on-danger transition hover:bg-danger-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {deleting ? 'Menghapus...' : 'Hapus'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={deleting}
          className="rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink-soft transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          Batal
        </button>
      </div>
    </div>
  );
}

export default function TaskAttachments({ todo, readOnly = false }) {
  const { user, notify } = useDashboard();
  const { refreshTodoCount } = useTaskLibrary();
  const [attachments, setAttachments] = useState([]);
  const [previewUrls, setPreviewUrls] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);
  const urlsRef = useRef({});
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const revokeAll = useCallback(() => {
    Object.values(urlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current = {};
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const rows = await listAttachments(todo.id);
        const urls = await buildPreviewUrls(rows);

        if (cancelled) {
          Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
          return;
        }

        revokeAll();
        urlsRef.current = urls;
        setPreviewUrls(urls);
        setAttachments(rows);
        setError('');
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Gagal memuat lampiran tugas.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [todo.id, revokeAll]);

  useEffect(() => () => revokeAll(), [revokeAll]);

  async function reload() {
    const rows = await listAttachments(todo.id);
    const urls = await buildPreviewUrls(rows);

    if (!mountedRef.current) {
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
      return;
    }

    revokeAll();
    urlsRef.current = urls;
    setPreviewUrls(urls);
    setAttachments(rows);

    if (previewId && !rows.some((row) => row.id === previewId)) {
      setPreviewId(null);
    }
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);

    if (readOnly || !files.length || uploading) return;

    setUploading(true);
    setError('');

    const failures = [];
    let added = 0;

    for (const file of files) {
      try {
        await addAttachment(todo.id, user, file);
        added += 1;
      } catch (err) {
        failures.push(err.message || `Gagal menambahkan "${file.name}".`);
      }
    }

    if (added > 0) {
      try {
        await reload();
        refreshTodoCount(todo.id);
      } catch (err) {
        failures.push(err.message || 'Gagal memuat ulang lampiran.');
      }
    }

    if (failures.length > 0) {
      const message =
        failures.length > 1
          ? `${failures[0]} (${failures.length} file dilewati.)`
          : failures[0];
      setError(message);
      notify(message, 'error', { force: true });
    } else if (added > 0) {
      notify(added === 1 ? 'Lampiran ditambahkan.' : `${added} lampiran ditambahkan.`);
    }

    if (inputRef.current) inputRef.current.value = '';
    setUploading(false);
  }

  async function handleDownload(attachment) {
    if (busyId) return;

    setBusyId(attachment.id);

    try {
      const blob = await getAttachmentBlob(attachment.id);

      if (!blob) {
        throw new Error('File tidak ditemukan di penyimpanan browser.');
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      const message = err.message || 'Gagal mengunduh lampiran.';
      setError(message);
      notify(message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(attachment) {
    if (readOnly || busyId) return;

    setBusyId(attachment.id);
    setError('');

    try {
      await removeAttachment(attachment.id);
      await reload();
      setConfirmId(null);
      refreshTodoCount(todo.id);
      notify('Lampiran dihapus.');
    } catch (err) {
      const message = err.message || 'Gagal menghapus lampiran.';
      setError(message);
      notify(message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragActive(false);
    if (readOnly) return;
    handleFiles(event.dataTransfer?.files);
  }

  const preview = attachments.find((attachment) => attachment.id === previewId);
  const previewUrl = preview ? previewUrls[preview.id] : null;
  const imageAttachments = attachments.filter(
    (attachment) => attachment.kind === 'image'
  );
  const fileAttachments = attachments.filter(
    (attachment) => attachment.kind !== 'image'
  );

  return (
    <div>
      {readOnly && (
        <p className="rounded-xl border border-line bg-cream/40 px-3 py-2 text-xs leading-relaxed text-ink-soft">
          Tugas sudah selesai; lampiran terkunci dan hanya bisa dilihat atau diunduh.
        </p>
      )}

      {!readOnly && (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!uploading) setDragActive(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragActive(false);
          }}
          onDrop={handleDrop}
          className={`rounded-2xl border border-dashed px-4 py-5 text-center transition ${
            dragActive
              ? 'border-lilac-400 bg-lilac-50/80'
              : 'border-line bg-cream/40'
          }`}
        >
          <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-mint-100 text-mint-700">
            <PaperclipIcon className="h-4 w-4" />
          </span>
          <p className="mt-2 text-xs font-semibold text-ink">
            {uploading ? 'Menyimpan lampiran...' : 'Tarik & lepas file di sini'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-faint">
            Gambar maks {formatFileSize(ATTACHMENT_LIMITS.imageBytes)} · file lain maks{' '}
            {formatFileSize(ATTACHMENT_LIMITS.fileBytes)} · maks{' '}
            {ATTACHMENT_LIMITS.perTodo} lampiran per tugas
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
            Gambar di sini tidak punya jadwal atau ceklis. Untuk gambar yang mengikuti
            progres materi, gunakan tab Materi.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="mt-3 rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Pilih file
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ATTACHMENT_ACCEPT}
            disabled={uploading}
            onChange={(event) => handleFiles(event.target.files)}
            className="sr-only"
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-danger-text">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="aspect-[4/3] animate-pulse rounded-xl border border-line bg-lilac-50"
              />
            ))}
          </div>
        ) : attachments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-cream/30 px-4 py-6 text-center">
            <p className="text-xs font-medium text-ink-soft">Belum ada lampiran.</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-faint">
              {readOnly
                ? 'Tugas ini tidak memiliki lampiran yang tersimpan.'
                : 'Simpan gambar tanpa jadwal, PDF, dokumen, atau arsip pendukung tugas di sini.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {preview && (
              <div className="rounded-2xl border border-line bg-cream/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-ink" title={preview.name}>
                    {preview.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewId(null)}
                    className="rounded-full px-2 py-1 text-xs font-semibold text-ink-faint transition hover:bg-paper hover:text-ink"
                  >
                    Tutup
                  </button>
                </div>
                {previewUrl ? (
                  <div className="relative mt-2 h-64 w-full overflow-hidden rounded-xl bg-ink/5">
                    <Image
                      src={previewUrl}
                      alt={preview.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 640px"
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-ink-faint">Gambar tidak tersedia.</p>
                )}
              </div>
            )}

            {imageAttachments.length > 0 && (
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {imageAttachments.map((attachment) => (
                  <li
                    key={attachment.id}
                    className="overflow-hidden rounded-xl border border-line bg-paper"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewId(attachment.id)}
                      disabled={busyId === attachment.id}
                      aria-label={`Lihat gambar "${attachment.name}"`}
                      className="relative block aspect-[4/3] w-full bg-lilac-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lilac-400"
                    >
                      {previewUrls[attachment.id] ? (
                        <Image
                          src={previewUrls[attachment.id]}
                          alt={attachment.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, 200px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xs text-ink-faint">
                          Memuat...
                        </span>
                      )}
                    </button>
                    <div className="space-y-2 p-2">
                      <div className="min-w-0">
                        <p
                          className="truncate text-xs font-medium text-ink"
                          title={attachment.name}
                        >
                          {attachment.name}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-faint">
                          {formatFileSize(attachment.size)} · {formatDate(attachment.createdAt)}
                        </p>
                      </div>
                      {!readOnly && confirmId === attachment.id ? (
                        <ConfirmDelete
                          attachment={attachment}
                          deleting={busyId === attachment.id}
                          onConfirm={handleDelete}
                          onCancel={() => setConfirmId(null)}
                        />
                      ) : (
                        <AttachmentActions
                          attachment={attachment}
                          busy={busyId === attachment.id}
                          onPreview={setPreviewId}
                          onDownload={handleDownload}
                          onDelete={setConfirmId}
                          canDelete={!readOnly}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {fileAttachments.length > 0 && (
              <ul>
                {fileAttachments.map((attachment) => (
                  <li
                    key={attachment.id}
                    className="flex flex-wrap items-start gap-3 border-b border-line/70 py-3 last:border-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lilac-50 text-lilac-600">
                      <PaperclipIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-xs font-semibold text-ink"
                        title={attachment.name}
                      >
                        {attachment.name}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-faint">
                        {formatFileSize(attachment.size)} · {formatDate(attachment.createdAt)}
                      </p>
                      {!readOnly && confirmId === attachment.id && (
                        <div className="mt-2">
                          <ConfirmDelete
                            attachment={attachment}
                            deleting={busyId === attachment.id}
                            onConfirm={handleDelete}
                            onCancel={() => setConfirmId(null)}
                          />
                        </div>
                      )}
                    </div>
                    {(!readOnly || confirmId !== attachment.id) && (
                      <AttachmentActions
                        attachment={attachment}
                        busy={busyId === attachment.id}
                        onPreview={setPreviewId}
                        onDownload={handleDownload}
                        onDelete={setConfirmId}
                        canDelete={!readOnly}
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}