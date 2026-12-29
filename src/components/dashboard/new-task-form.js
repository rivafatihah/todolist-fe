'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { createMateri, normalizeDateTime } from '@/lib/api';
import {
  formatScheduleRange,
  getScheduleValidationMessage,
  mergeScheduleEntries,
  normalizeScheduleEntry,
  todayKey,
} from '@/lib/calendar';
import {
  addAttachment,
  validateMaterialInput,
} from '@/lib/task-library';
import { getMaterialStartValidationError } from '@/lib/schedule-guard';
import { STATUS_LIST, STATUS_META, TODO_STATUS } from '@/lib/todo-status';
import AlertDialog from './alert-dialog';
import ConfirmDialog from './confirm-dialog';
import { useDashboard } from './dashboard-provider';
import QuickAddLibrary, {
  releaseDraftAttachments,
  releaseDraftMaterials,
} from './quick-add-library';
import { useTaskLibrary } from './task-library-provider';

const fieldClass =
  'block w-full rounded-xl border border-line/90 bg-cream/55 px-3.5 py-3 text-sm text-ink-soft transition placeholder:text-ink-faint focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60';

const submitButtonClass =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-semibold text-on-primary shadow-[0_14px_30px_-22px_rgba(61,104,73,0.9)] transition hover:bg-primary-hover hover:shadow-[0_16px_34px_-22px_rgba(61,104,73,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-faint disabled:shadow-none disabled:ring-1 disabled:ring-inset disabled:ring-line';

const STATUS_OPTIONS = STATUS_LIST.map((value) => ({
  value,
  label: STATUS_META[value].label,
}));

function toPlanRange(entry) {
  if (!entry?.startDate) {
    return { plan_start_at: null, plan_end_at: null };
  }

  const startTime = entry.startTime || '00:00:00';
  const endDate = entry.endDate || entry.startDate;
  const endTime = entry.endTime || '23:59:59';

  return {
    plan_start_at: normalizeDateTime(`${entry.startDate} ${startTime}`),
    plan_end_at: normalizeDateTime(`${endDate} ${endTime}`),
  };
}

function collectDraftMaterials(materials) {
  const items = [];

  for (const [index, entry] of materials.entries()) {
    const judul = entry.judul.trim();
    const isi = entry.isi.trim();
    const images = Array.isArray(entry.images) ? entry.images : [];

    if (!judul && !isi && images.length === 0) continue;

    try {
      const normalized = validateMaterialInput({
        judul,
        isi,
        imageCount: images.length,
      });

      let schedule = null;

      if (entry.followTask === false) {
        if (!entry.startDate) {
          return {
            error: `Tanggal mulai materi ${index + 1} wajib diisi bila tidak mengikuti jadwal tugas.`,
          };
        }

        const materialEndDate = entry.endDate || entry.startDate;
        const scheduleError = getScheduleValidationMessage({
          startDate: entry.startDate,
          startTime: entry.startTime,
          endDate: materialEndDate,
          endTime: entry.endTime,
          requireFuture: true,
        });

        if (scheduleError) {
          return { error: `Materi ${index + 1}: ${scheduleError}` };
        }

        schedule = normalizeScheduleEntry({
          startDate: entry.startDate,
          startTime: entry.startTime,
          endDate: materialEndDate,
          endTime: entry.endTime,
        });
      }

      items.push({
        ...normalized,
        schedule,
        images: images.map((image) => image.file),
      });
    } catch (error) {
      return { error: error.message || 'Materi tidak valid.' };
    }
  }

  return { items };
}

function sameScheduleEntry(left, right) {
  if (!left && !right) return true;
  if (!left || !right) return false;

  return (
    left.startDate === right.startDate &&
    left.startTime === right.startTime &&
    left.endDate === right.endDate &&
    left.endTime === right.endTime
  );
}

function ChevronIcon({ className = 'h-2.5 w-2.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="m4.5 6 3.5 3.5L11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon({ className = 'h-3 w-3' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="m3.5 8.3 2.8 2.8 6.2-6.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatusSelect({ id, value, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const current = STATUS_META[value] || STATUS_META[TODO_STATUS.BELUM];

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const options = menuRef.current?.querySelectorAll('[data-status-option]');
    if (!options?.length) return;

    const selectedIndex = Math.max(
      0,
      STATUS_OPTIONS.findIndex((option) => option.value === value)
    );
    options[selectedIndex]?.focus();
  }, [open, value]);

  function choose(nextValue) {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function optionButtons() {
    return Array.from(menuRef.current?.querySelectorAll('[data-status-option]') || []);
  }

  function handleOptionKeyDown(event, index) {
    const buttons = optionButtons();
    if (!buttons.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      buttons[(index + 1) % buttons.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      buttons[(index - 1 + buttons.length) % buttons.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      buttons[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      buttons[buttons.length - 1]?.focus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  const menu = open ? (
    <div
      ref={menuRef}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }}
      className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-line bg-paper p-1.5 shadow-[0_20px_48px_-26px_rgba(43,36,51,0.42)]"
    >
      <ul role="listbox" aria-labelledby={id} className="space-y-0.5">
        {STATUS_OPTIONS.map((option, index) => {
          const selected = option.value === value;

          return (
            <li key={option.value} role="option" aria-selected={selected}>
              <button
                type="button"
                data-status-option
                onClick={() => choose(option.value)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition focus:outline-none ${
                  selected
                    ? 'bg-lilac-50 font-semibold text-ink'
                    : 'text-ink-soft hover:bg-cream/70 hover:text-ink focus-visible:bg-cream/70 focus-visible:text-ink'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${STATUS_META[option.value].dotClass}`}
                />
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {selected && <CheckIcon className="h-3.5 w-3.5 shrink-0 text-mint-700" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;

  return (
    <div ref={containerRef} className="relative w-full">
      <label
        htmlFor={id}
        className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
      >
        Status
      </label>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="mt-1.5 flex w-full items-center justify-between gap-2 rounded-xl border border-line/90 bg-cream/55 px-3.5 py-3 text-left text-sm font-medium text-ink transition hover:border-lilac-300 hover:bg-paper focus:outline-none focus-visible:border-lilac-400 focus-visible:ring-2 focus-visible:ring-lilac-200"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${current.dotClass}`} />
          <span className="truncate">{current.label}</span>
        </span>
        <ChevronIcon
          className={`h-3 w-3 shrink-0 text-ink-faint transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {menu}
    </div>
  );
}

export default function NewTaskForm({
  defaultDate = '',
  onCreated,
  cancelHref = '/dashboard/tugas',
}) {
  const { user, createTodo, refreshTodos, notify } = useDashboard();
  const { refreshTodoCount } = useTaskLibrary();
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const statusId = `${idPrefix}-status`;
  const startDateId = `${idPrefix}-start-date`;
  const startTimeId = `${idPrefix}-start-time`;
  const endDateId = `${idPrefix}-end-date`;
  const endTimeId = `${idPrefix}-end-time`;
  const detailHeadingId = `${idPrefix}-detail-heading`;
  const scheduleHeadingId = `${idPrefix}-schedule-heading`;
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [status, setStatus] = useState(TODO_STATUS.BELUM);
  const [startDate, setStartDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState(defaultDate);
  const [endTime, setEndTime] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [pendingExtension, setPendingExtension] = useState(null);
  const [scheduleAlert, setScheduleAlert] = useState('');

  function buildHeaderEntry() {
    if (!startDate) return null;

    return normalizeScheduleEntry({
      startDate,
      startTime,
      endDate: endDate || startDate,
      endTime,
    });
  }

  function handleStartDateChange(value) {
    setStartDate(value);

    if (value && (!endDate || endDate < value)) {
      setEndDate(value);
    }
  }

  async function persistTask({ headerEntry, items }) {
    const title = judul.trim();
    const cleanStartDate = headerEntry?.startDate || null;
    const cleanEndDate = headerEntry?.endDate || null;
    const cleanStartTime = headerEntry?.startTime || null;
    const cleanEndTime = headerEntry?.endTime || null;
    const cleanDescription = deskripsi.trim() || null;
    const headerPlan = toPlanRange(headerEntry);

    const photoAttachment = attachments.find((item) =>
      item?.file?.type?.startsWith('image/')
    );
    const fotoFile = photoAttachment?.file || null;

    setFormError('');
    setSubmitting(true);
    const created = await createTodo({
      judul: title,
      deskripsi: cleanDescription,
      status,
      tanggal_mulai: cleanStartDate,
      tanggal_selesai: cleanEndDate,
      jam_mulai: cleanStartTime,
      jam_selesai: cleanEndTime,
      plan_start_at: headerPlan.plan_start_at,
      plan_end_at: headerPlan.plan_end_at,
      is_done: status === TODO_STATUS.SELESAI,
      startDate: cleanStartDate || '',
      startTime: cleanStartTime || '',
      endDate: cleanEndDate || '',
      endTime: cleanEndTime || '',
      foto: fotoFile,
    });

    if (!created) {
      setSubmitting(false);
      return;
    }

    const failures = [];

    for (const [index, material] of items.entries()) {
      try {
        const materialPlan = material.schedule
          ? toPlanRange(material.schedule)
          : headerPlan;

        await createMateri(created.id, {
          judul_materi: material.judul || `Materi ${index + 1}`,
          urutan: index + 1,
          status: TODO_STATUS.BELUM,
          plan_start_at: materialPlan.plan_start_at,
          plan_end_at: materialPlan.plan_end_at,
        });
      } catch (error) {
        failures.push(error.message || 'Gagal menyimpan materi.');
      }
    }

    for (const attachment of attachments) {
      try {
        await addAttachment(created.id, user, attachment.file);
      } catch (error) {
        failures.push(
          error.message || `Gagal menyimpan "${attachment.meta.name}".`
        );
      }
    }

    if (items.length > 0) {
      await refreshTodos();
    }
    if (items.length > 0 || attachments.length > 0) {
      refreshTodoCount(created.id);
    }

    releaseDraftAttachments(attachments);
    releaseDraftMaterials(materials);
    setPendingExtension(null);
    setMaterials([]);
    setAttachments([]);
    setLibraryOpen(false);
    setJudul('');
    setDeskripsi('');
    setStatus(TODO_STATUS.BELUM);
    setStartDate(defaultDate);
    setStartTime('');
    setEndDate(defaultDate);
    setEndTime('');
    setSubmitting(false);

    if (failures.length > 0) {
      const message =
        failures.length > 1
          ? `${failures[0]} (${failures.length - 1} lainnya)`
          : failures[0];
      setFormError(message);
      notify(
        `Tugas dibuat, tetapi ${failures.length} materi/lampiran gagal disimpan. Lengkapi lewat "Materi & lampiran".`,
        'error',
        { force: true }
      );
    } else {
      setFormError('');
      const extras = [];

      if (items.length > 0) extras.push(`${items.length} materi`);
      if (attachments.length > 0) extras.push(`${attachments.length} lampiran`);

      if (extras.length > 0) {
        notify(`Tugas beserta ${extras.join(' dan ')} ditambahkan.`, 'success', {
          force: true,
        });
      }
    }

    onCreated?.(created);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const title = judul.trim();
    if (!title || submitting) return;

    const resolvedEndDate = endDate || startDate;
    const validation = getScheduleValidationMessage({
      startDate,
      startTime,
      endDate: resolvedEndDate,
      endTime,
      requireFuture: true,
    });

    if (validation) {
      setFormError(validation);
      notify(validation, 'error', { force: true });
      return;
    }

    const draftMaterials = collectDraftMaterials(materials);

    if (draftMaterials.error) {
      setFormError(draftMaterials.error);
      notify(draftMaterials.error, 'error', { force: true });
      if (!libraryOpen) setLibraryOpen(true);
      return;
    }

    const headerEntry = buildHeaderEntry();
    const customSchedules = draftMaterials.items
      .map((item) => item.schedule)
      .filter(Boolean);
    let effectiveHeader = headerEntry;

    if (headerEntry) {
      const invalidIndex = draftMaterials.items.findIndex(
        (item) =>
          item.schedule &&
          getMaterialStartValidationError(item.schedule, headerEntry)
      );

      if (invalidIndex >= 0) {
        const invalidItem = draftMaterials.items[invalidIndex];
        const message = `Materi ${invalidIndex + 1}: ${getMaterialStartValidationError(
          invalidItem.schedule,
          headerEntry
        )}`;
        setFormError(message);
        setScheduleAlert(message);
        if (!libraryOpen) setLibraryOpen(true);
        return;
      }
    }

    if (customSchedules.length > 0) {
      const merged = customSchedules.reduce(
        (current, schedule) => mergeScheduleEntries(current, schedule),
        headerEntry || null
      );

      if (headerEntry && !sameScheduleEntry(headerEntry, merged)) {
        setPendingExtension({
          from: headerEntry,
          proposed: merged,
          items: draftMaterials.items,
        });
        return;
      }

      effectiveHeader = merged;
    }

    await persistTask({ headerEntry: effectiveHeader, items: draftMaterials.items });
  }

  async function handleConfirmExtension() {
    if (!pendingExtension || submitting) return;

    const pending = pendingExtension;
    setPendingExtension(null);
    setStartDate(pending.proposed.startDate);
    setStartTime(pending.proposed.startTime);
    setEndDate(pending.proposed.endDate);
    setEndTime(pending.proposed.endTime);
    await persistTask({
      headerEntry: pending.proposed,
      items: pending.items,
    });
  }

  const feedback = formError ? (
    <p role="alert" className="text-xs font-medium leading-relaxed text-danger-text">
      {formError}
    </p>
  ) : (
    <p className="text-xs leading-relaxed text-ink-faint">
      {startDate
        ? 'Jam boleh dikosongkan. Tanggal selesai mengikuti tanggal mulai bila tidak diubah.'
        : 'Tanpa tanggal, tugas memakai tanggal dibuat.'}
    </p>
  );

  const libraryField = (
    <QuickAddLibrary
      open={libraryOpen}
      onToggle={() => setLibraryOpen((prev) => !prev)}
      materials={materials}
      setMaterials={setMaterials}
      attachments={attachments}
      setAttachments={setAttachments}
      taskSchedule={buildHeaderEntry()}
      disabled={submitting}
    />
  );

  const scheduleAlertDialog = (
    <AlertDialog
      open={Boolean(scheduleAlert)}
      title="Jadwal materi tidak valid"
      description={scheduleAlert}
      onClose={() => setScheduleAlert('')}
    />
  );

  const extensionDialog = (
    <ConfirmDialog
      open={Boolean(pendingExtension)}
      title="Perpanjang tenggat tugas?"
      description={
        pendingExtension
          ? `Jadwal tugas saat ini ${formatScheduleRange(pendingExtension.from)}. Ada materi yang jadwal selesainya melewati tenggat tugas. Perpanjang tenggat tugas menjadi ${formatScheduleRange(pendingExtension.proposed)}?`
          : ''
      }
      confirmLabel="Perpanjang & simpan"
      onConfirm={handleConfirmExtension}
      onCancel={() => setPendingExtension(null)}
    />
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <section
          aria-labelledby={detailHeadingId}
          className="rounded-2xl border border-line/80 bg-cream/30 p-4"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-mint-700 ring-1 ring-mint-200/70">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <h2
                id={detailHeadingId}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint"
              >
                Detail tugas
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">
                Judul wajib diisi; deskripsi dan status bisa disesuaikan.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor={titleId}
                className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Judul tugas
              </label>
              <input
                id={titleId}
                type="text"
                required
                maxLength={255}
                value={judul}
                onChange={(event) => setJudul(event.target.value)}
                placeholder="Apa yang mau dibereskan?"
                className={`${fieldClass} mt-1.5 font-medium text-ink`}
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={descriptionId}
                  className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
                >
                  Deskripsi (opsional)
                </label>
                <input
                  id={descriptionId}
                  type="text"
                  value={deskripsi}
                  onChange={(event) => setDeskripsi(event.target.value)}
                  placeholder="Catatan tambahan"
                  className={`${fieldClass} mt-1.5`}
                />
              </div>

              <StatusSelect id={statusId} value={status} onChange={setStatus} />
            </div>
          </div>
        </section>

        <section
          aria-labelledby={scheduleHeadingId}
          className="rounded-2xl border border-line/80 bg-cream/30 p-4"
        >
          <div className="flex items-center gap-2">
            <h2
              id={scheduleHeadingId}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint"
            >
              Jadwal
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-line/80" />
          </div>

          <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor={startDateId}
                className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Tanggal mulai
              </label>
              <input
                id={startDateId}
                type="date"
                min={todayKey()}
                value={startDate}
                onChange={(event) => handleStartDateChange(event.target.value)}
                className={`${fieldClass} mt-1.5 min-w-0`}
              />
            </div>

            <div>
              <label
                htmlFor={startTimeId}
                className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Jam mulai
              </label>
              <input
                id={startTimeId}
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                disabled={!startDate}
                className={`${fieldClass} mt-1.5 min-w-0`}
              />
            </div>

            <div>
              <label
                htmlFor={endDateId}
                className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Tanggal selesai
              </label>
              <input
                id={endDateId}
                type="date"
                min={startDate || todayKey()}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                disabled={!startDate}
                className={`${fieldClass} mt-1.5 min-w-0`}
              />
            </div>

            <div>
              <label
                htmlFor={endTimeId}
                className="block text-xs font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Jam selesai
              </label>
              <input
                id={endTimeId}
                type="time"
                min={endDate === startDate && startTime ? startTime : undefined}
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                disabled={!startDate}
                className={`${fieldClass} mt-1.5 min-w-0`}
              />
            </div>
          </div>
        </section>
      </div>

      {libraryField}

      <div className="flex flex-col gap-3 border-t border-line/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">{feedback}</div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <Link
            href={cancelHref}
            aria-disabled={submitting}
            onClick={(event) => {
              if (submitting) event.preventDefault();
            }}
            className={`inline-flex w-full items-center justify-center rounded-xl border border-line bg-paper px-5 py-3 text-xs font-semibold text-ink-soft transition hover:border-ink/20 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 sm:w-auto ${
              submitting ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting || !judul.trim()}
            className={`w-full sm:w-auto sm:min-w-[160px] ${submitButtonClass}`}
          >
            {submitting ? 'Menyimpan...' : 'Simpan tugas'}
            {!submitting && (
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      </div>
      {scheduleAlertDialog}
      {extensionDialog}
    </form>
  );
}