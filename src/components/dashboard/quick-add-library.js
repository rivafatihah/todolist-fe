'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_LIMITS,
  MATERIAL_LIMITS,
  formatFileSize,
  validateAttachmentFile,
} from '@/lib/task-library';
import { useDashboard } from './dashboard-provider';

let draftSequence = 0;

function nextDraftId(prefix) {
  draftSequence += 1;
  return `${prefix}-${draftSequence}`;
}

export function createMaterialDraft() {
  return {
    id: nextDraftId('material'),
    judul: '',
    isi: '',
  };
}

export function releaseDraftAttachments(items) {
  for (const item of items || []) {
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
  }
}

function ChevronIcon({ className = 'h-2.5 w-2.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="m4.5 6 3.5 3.5L11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PaperclipIcon({ className = 'h-3.5 w-3.5' }) {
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

function FileIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 2.5h5l3 3v8H4v-11Z M9 2.5v3h3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIcon({ className = 'h-2.5 w-2.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function TrashIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8h5.6l.7-8M6.5 7v3M9.5 7v3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function buildAttachmentDraft(file) {
  const meta = validateAttachmentFile(file);

  return {
    id: nextDraftId('attachment'),
    file,
    meta,
    previewUrl: meta.kind === 'image' ? URL.createObjectURL(file) : null,
  };
}

export default function QuickAddLibrary({
  open,
  onToggle,
  materials,
  setMaterials,
  attachments,
  setAttachments,
  disabled = false,
}) {
  const { notify } = useDashboard();
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const attachmentsRef = useRef(attachments);
  const sectionId = useId();
  const inputId = useId();

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => () => releaseDraftAttachments(attachmentsRef.current), []);

  function handleToggle() {
    if (disabled) return;
    onToggle();
  }

  function addMaterial() {
    if (disabled || materials.length >= MATERIAL_LIMITS.perTodo) return;
    setMaterials((prev) => [...prev, createMaterialDraft()]);
  }

  function updateMaterial(id, patch) {
    setMaterials((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function removeMaterial(id) {
    setMaterials((prev) => prev.filter((item) => item.id !== id));
  }

  function removeAttachment(id) {
    const target = attachments.find((item) => item.id === id);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  }

  function handleFiles(fileList) {
    if (disabled) return;

    const files = Array.from(fileList || []);
    if (!files.length) return;

    setError('');

    if (attachments.length >= ATTACHMENT_LIMITS.perTodo) {
      const message = `Maksimal ${ATTACHMENT_LIMITS.perTodo} lampiran per tugas.`;
      setError(message);
      notify(message, 'error', { force: true });
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const remaining = ATTACHMENT_LIMITS.perTodo - attachments.length;
    const accepted = [];
    const failures = [];

    for (const file of files) {
      if (accepted.length >= remaining) {
        failures.push(`Maksimal ${ATTACHMENT_LIMITS.perTodo} lampiran per tugas.`);
        break;
      }

      try {
        accepted.push(buildAttachmentDraft(file));
      } catch (err) {
        failures.push(err.message || `Gagal menambahkan "${file.name}".`);
      }
    }

    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted]);
    }

    if (failures.length > 0) {
      const message =
        failures.length > 1
          ? `${failures[0]} (${failures.length} file dilewati.)`
          : failures[0];
      setError(message);
      notify(message, 'error', { force: true });
    }

    if (inputRef.current) inputRef.current.value = '';
  }

  const itemCount = materials.length + attachments.length;
  const summary =
    itemCount === 0
      ? 'Opsional'
      : [
          materials.length > 0 ? `${materials.length} materi` : null,
          attachments.length > 0 ? `${attachments.length} file` : null,
        ]
          .filter(Boolean)
          .join(' · ');

  return (
    <section className="mt-3 rounded-xl border border-line bg-cream/40">
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        aria-expanded={open}
        aria-controls={sectionId}
        className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-cream/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="flex min-w-0 items-center gap-2 text-[11px] font-semibold text-ink-soft">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lilac-50 text-lilac-600">
            <PaperclipIcon className="h-3 w-3" />
          </span>
          <span className="truncate">Materi & lampiran</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${
              itemCount > 0
                ? 'border-lilac-200 bg-lilac-50 text-lilac-700'
                : 'border-line bg-paper text-ink-faint'
            }`}
          >
            {summary}
          </span>
          <ChevronIcon
            className={`h-2.5 w-2.5 text-ink-faint transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {open && (
        <div id={sectionId} className="border-t border-line/70 px-3 pb-3 pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Materi
            </p>
            <span className="text-[9px] font-medium text-ink-faint">
              {materials.length}/{MATERIAL_LIMITS.perTodo}
            </span>
          </div>

          {materials.length === 0 ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint">
              Belum ada materi. Tambahkan catatan pendukung untuk tugas ini.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {materials.map((material, index) => (
                <li
                  key={material.id}
                  className="rounded-xl border border-line bg-paper p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                      Materi {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMaterial(material.id)}
                      disabled={disabled}
                      aria-label={`Hapus materi ${index + 1}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-rose-200/80 bg-rose-50/70 text-rose-600 transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={material.judul}
                    maxLength={MATERIAL_LIMITS.titleLength}
                    disabled={disabled}
                    onChange={(event) =>
                      updateMaterial(material.id, { judul: event.target.value })
                    }
                    placeholder="Judul materi (opsional)"
                    className="mt-1.5 w-full rounded-lg border border-line bg-cream/50 px-2.5 py-1.5 text-xs font-medium text-ink transition placeholder:text-ink-faint/80 focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <textarea
                    value={material.isi}
                    rows={3}
                    maxLength={MATERIAL_LIMITS.contentLength}
                    disabled={disabled}
                    onChange={(event) =>
                      updateMaterial(material.id, { isi: event.target.value })
                    }
                    placeholder="Tulis isi materi..."
                    className="mt-1.5 w-full resize-y rounded-lg border border-line bg-cream/50 px-2.5 py-1.5 text-xs leading-relaxed text-ink-soft transition placeholder:text-ink-faint/80 focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <p className="mt-0.5 text-right text-[9px] text-ink-faint">
                    {material.isi.length}/{MATERIAL_LIMITS.contentLength}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={addMaterial}
            disabled={disabled || materials.length >= MATERIAL_LIMITS.perTodo}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <PlusIcon />
            Tambah materi
          </button>

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Lampiran
            </p>
            <span className="text-[9px] font-medium text-ink-faint">
              {attachments.length}/{ATTACHMENT_LIMITS.perTodo}
            </span>
          </div>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!disabled) setDragActive(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragActive(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              handleFiles(event.dataTransfer?.files);
            }}
            className={`mt-1.5 rounded-xl border border-dashed px-3 py-3 text-center transition ${
              dragActive
                ? 'border-lilac-400 bg-lilac-50/80'
                : 'border-line bg-paper/60'
            }`}
          >
            <p className="text-[11px] font-semibold text-ink">
              Tarik & lepas file di sini
            </p>
            <p className="mt-0.5 text-[9px] leading-relaxed text-ink-faint">
              Gambar maks {formatFileSize(ATTACHMENT_LIMITS.imageBytes)} · file lain
              maks {formatFileSize(ATTACHMENT_LIMITS.fileBytes)} · maks{' '}
              {ATTACHMENT_LIMITS.perTodo} per tugas
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || attachments.length >= ATTACHMENT_LIMITS.perTodo}
              className="mt-2 rounded-full border border-line bg-paper px-3 py-1 text-[10px] font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Pilih file
            </button>
            <label htmlFor={inputId} className="sr-only">
              Pilih lampiran tugas
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              multiple
              accept={ATTACHMENT_ACCEPT}
              disabled={disabled}
              onChange={(event) => handleFiles(event.target.files)}
              className="sr-only"
            />
          </div>

          {error && (
            <p role="alert" className="mt-2 text-[10px] font-medium text-rose-600">
              {error}
            </p>
          )}

          {attachments.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {attachments.map((attachment) => (
                <li
                  key={attachment.id}
                  className="flex items-center gap-2 rounded-xl border border-line bg-paper p-2"
                >
                  {attachment.previewUrl ? (
                    <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-lilac-50">
                      <Image
                        src={attachment.previewUrl}
                        alt={attachment.meta.name}
                        fill
                        unoptimized
                        sizes="36px"
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lilac-50 text-lilac-600">
                      <FileIcon className="h-4 w-4" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-[11px] font-medium text-ink"
                      title={attachment.meta.name}
                    >
                      {attachment.meta.name}
                    </p>
                    <p className="mt-0.5 text-[9px] text-ink-faint">
                      {formatFileSize(attachment.meta.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(attachment.id)}
                    disabled={disabled}
                    aria-label={`Hapus "${attachment.meta.name}"`}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-rose-200/80 bg-rose-50/70 text-rose-600 transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
