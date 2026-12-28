'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_LIMITS,
  MATERIAL_IMAGE_ACCEPT,
  MATERIAL_LIMITS,
  formatFileSize,
  validateAttachmentFile,
  validateMaterialImage,
} from '@/lib/task-library';
import { useDashboard } from './dashboard-provider';
import MaterialScheduleFields from './material-schedule-fields';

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
    followTask: true,
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    images: [],
  };
}

export function releaseDraftAttachments(items) {
  for (const item of items || []) {
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
  }
}

export function releaseDraftMaterials(items) {
  for (const material of items || []) {
    for (const image of material?.images || []) {
      if (image?.previewUrl) URL.revokeObjectURL(image.previewUrl);
    }
  }
}

function buildMaterialImageDraft(file) {
  const meta = validateMaterialImage(file);

  return {
    id: nextDraftId('material-image'),
    file,
    meta,
    previewUrl: URL.createObjectURL(file),
  };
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
  taskSchedule = null,
  disabled = false,
}) {
  const { notify } = useDashboard();
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const attachmentsRef = useRef(attachments);
  const materialsRef = useRef(materials);
  const sectionId = useId();
  const inputId = useId();

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => {
    materialsRef.current = materials;
  }, [materials]);

  useEffect(
    () => () => {
      releaseDraftAttachments(attachmentsRef.current);
      releaseDraftMaterials(materialsRef.current);
    },
    []
  );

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
    const target = materials.find((item) => item.id === id);
    if (target) releaseDraftMaterials([target]);
    setMaterials((prev) => prev.filter((item) => item.id !== id));
  }

  function handleFollowTaskChange(material, followTask) {
    if (followTask) {
      updateMaterial(material.id, { followTask: true });
      return;
    }

    const patch = { followTask: false };

    if (!material.startDate && taskSchedule) {
      patch.startDate = taskSchedule.startDate || '';
      patch.startTime = taskSchedule.startTime || '';
      patch.endDate = taskSchedule.endDate || taskSchedule.startDate || '';
      patch.endTime = taskSchedule.endTime || '';
    }

    updateMaterial(material.id, patch);
  }

  function handleMaterialImageInput(materialId, event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (disabled || !files.length) return;

    const target = materials.find((item) => item.id === materialId);
    const existing = target?.images || [];
    const remaining = MATERIAL_LIMITS.imagesPerMaterial - existing.length;

    if (remaining <= 0) {
      const message = `Maksimal ${MATERIAL_LIMITS.imagesPerMaterial} gambar per materi.`;
      setError(message);
      notify(message, 'error', { force: true });
      return;
    }

    const accepted = [];
    const failures = [];

    for (const file of files) {
      if (accepted.length >= remaining) {
        failures.push(`Maksimal ${MATERIAL_LIMITS.imagesPerMaterial} gambar per materi.`);
        break;
      }

      try {
        accepted.push(buildMaterialImageDraft(file));
      } catch (err) {
        failures.push(err.message || `Gagal menambahkan "${file.name}".`);
      }
    }

    if (accepted.length > 0) {
      updateMaterial(materialId, { images: [...existing, ...accepted] });
    }

    if (failures.length > 0) {
      const message =
        failures.length > 1
          ? `${failures[0]} (${failures.length} file dilewati.)`
          : failures[0];
      setError(message);
      notify(message, 'error', { force: true });
    } else {
      setError('');
    }
  }

  function removeMaterialImage(materialId, imageId) {
    const target = materials.find((item) => item.id === materialId);
    const image = target?.images?.find((item) => item.id === imageId);
    if (image?.previewUrl) URL.revokeObjectURL(image.previewUrl);
    updateMaterial(materialId, {
      images: (target?.images || []).filter((item) => item.id !== imageId),
    });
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
    <section className="rounded-2xl border border-line/80 bg-cream/35">
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        aria-expanded={open}
        aria-controls={sectionId}
        className="flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition hover:bg-cream/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="flex min-w-0 items-center gap-2.5 text-xs font-semibold text-ink-soft">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-lilac-600 ring-1 ring-line/80">
            <PaperclipIcon className="h-3.5 w-3.5" />
          </span>
          <span className="truncate">Materi & lampiran</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full bg-paper/80 px-2 py-0.5 text-xs font-semibold ${
              itemCount > 0 ? 'text-lilac-700' : 'text-ink-faint'
            }`}
          >
            {summary}
          </span>
          <ChevronIcon
            className={`h-3 w-3 text-ink-faint transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {open && (
        <div id={sectionId} className="border-t border-line/70 px-3.5 pb-3.5 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Materi
            </p>
            <span className="text-xs font-medium text-ink-faint">
              {materials.length}/{MATERIAL_LIMITS.perTodo}
            </span>
          </div>

          {materials.length === 0 ? (
            <p className="mt-2 text-xs leading-relaxed text-ink-faint">
              Belum ada materi. Tambahkan catatan pendukung untuk tugas ini.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2.5">
              {materials.map((material, index) => (
                <li
                  key={material.id}
                  className="rounded-xl border border-line/80 bg-paper p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">
                      Materi {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMaterial(material.id)}
                      disabled={disabled}
                      aria-label={`Hapus materi ${index + 1}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-danger-border bg-danger-surface text-danger-text transition hover:border-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-50"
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
                    className="mt-2 w-full rounded-lg border border-line/90 bg-cream/50 px-3 py-2 text-xs font-medium text-ink transition placeholder:text-ink-faint focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60"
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
                    className="mt-2 w-full resize-y rounded-lg border border-line/90 bg-cream/50 px-3 py-2 text-xs leading-relaxed text-ink-soft transition placeholder:text-ink-faint focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <p className="mt-1 text-right text-xs text-ink-faint">
                    {material.isi.length}/{MATERIAL_LIMITS.contentLength}
                  </p>

                  <MaterialScheduleFields
                    idPrefix={`draft-${material.id}`}
                    followTask={material.followTask !== false}
                    onFollowTaskChange={(checked) =>
                      handleFollowTaskChange(material, checked)
                    }
                    startDate={material.startDate || ''}
                    startTime={material.startTime || ''}
                    endDate={material.endDate || ''}
                    endTime={material.endTime || ''}
                    onChange={(field, value) =>
                      updateMaterial(material.id, { [field]: value })
                    }
                    taskEntry={taskSchedule}
                    disabled={disabled}
                  />

                  <div className="mt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink-faint">
                        Gambar materi ({(material.images || []).length}/
                        {MATERIAL_LIMITS.imagesPerMaterial})
                      </span>
                      <label
                        htmlFor={`material-image-input-${material.id}`}
                        className={`inline-flex cursor-pointer items-center rounded-lg border border-line/90 bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus-within:ring-2 focus-within:ring-lilac-400 ${
                          disabled ||
                          (material.images || []).length >= MATERIAL_LIMITS.imagesPerMaterial
                            ? 'pointer-events-none opacity-50'
                            : ''
                        }`}
                      >
                        Pilih gambar
                      </label>
                      <input
                        id={`material-image-input-${material.id}`}
                        type="file"
                        multiple
                        accept={MATERIAL_IMAGE_ACCEPT}
                        disabled={
                          disabled ||
                          (material.images || []).length >= MATERIAL_LIMITS.imagesPerMaterial
                        }
                        onChange={(event) =>
                          handleMaterialImageInput(material.id, event)
                        }
                        className="sr-only"
                      />
                    </div>
                    {(material.images || []).length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {(material.images || []).map((image) => (
                          <li
                            key={image.id}
                            className="relative h-16 w-16 overflow-hidden rounded-lg border border-line bg-lilac-50"
                          >
                            <Image
                              src={image.previewUrl}
                              alt={image.meta?.name || 'Gambar materi'}
                              fill
                              unoptimized
                              sizes="64px"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                removeMaterialImage(material.id, image.id)
                              }
                              disabled={disabled}
                              aria-label={`Hapus gambar "${image.meta?.name || 'materi'}"`}
                              className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-ink/75 text-cream transition hover:bg-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
                                <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                              </svg>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
                      Gambar di materi ikut jadwal &amp; ceklis materi. Untuk gambar
                      tanpa jadwal, pakai Lampiran.
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={addMaterial}
            disabled={disabled || materials.length >= MATERIAL_LIMITS.perTodo}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-line/90 bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <PlusIcon />
            Tambah materi
          </button>

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Lampiran
            </p>
            <span className="text-xs font-medium text-ink-faint">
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
            className={`mt-2 rounded-xl border border-dashed px-4 py-4 text-center transition ${
              dragActive
                ? 'border-lilac-400 bg-lilac-50/80'
                : 'border-line/90 bg-paper/65 hover:border-lilac-200'
            }`}
          >
            <p className="text-xs font-semibold text-ink">
              Tarik & lepas file di sini
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-faint">
              Gambar maks {formatFileSize(ATTACHMENT_LIMITS.imageBytes)} · file lain
              maks {formatFileSize(ATTACHMENT_LIMITS.fileBytes)} · maks{' '}
              {ATTACHMENT_LIMITS.perTodo} per tugas
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || attachments.length >= ATTACHMENT_LIMITS.perTodo}
              className="mt-2.5 rounded-lg border border-line/90 bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-60"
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
            <p role="alert" className="mt-2 text-xs font-medium leading-relaxed text-danger-text">
              {error}
            </p>
          )}

          {attachments.length > 0 && (
            <ul className="mt-2.5 space-y-2">
              {attachments.map((attachment) => (
                <li
                  key={attachment.id}
                  className="flex items-center gap-2.5 rounded-xl border border-line/80 bg-paper p-2.5"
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
                      className="truncate text-xs font-medium text-ink"
                      title={attachment.meta.name}
                    >
                      {attachment.meta.name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-faint">
                      {formatFileSize(attachment.meta.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(attachment.id)}
                    disabled={disabled}
                    aria-label={`Hapus "${attachment.meta.name}"`}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-danger-border bg-danger-surface text-danger-text transition hover:border-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-50"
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
