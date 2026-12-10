'use client';

import { useEffect, useRef, useState } from 'react';
import { getScheduleValidationMessage, todayKey } from '@/lib/calendar';
import {
  addAttachment,
  addMaterial,
  validateMaterialInput,
} from '@/lib/task-library';
import { STATUS_LIST, STATUS_META, TODO_STATUS } from '@/lib/todo-status';
import { useDashboard } from './dashboard-provider';
import QuickAddLibrary, {
  releaseDraftAttachments,
} from './quick-add-library';
import { useTaskLibrary } from './task-library-provider';

const scheduleFieldClass =
  'border-0 bg-transparent p-0 text-[11px] text-ink-soft focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50';

const calendarFieldClass =
  'block w-full rounded-lg border border-line bg-cream/50 px-3 transition placeholder:text-ink-faint/80 focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60';

const STATUS_OPTIONS = STATUS_LIST.map((value) => ({
  value,
  label: STATUS_META[value].label,
}));

function collectDraftMaterials(materials) {
  const items = [];

  for (const entry of materials) {
    const judul = entry.judul.trim();
    const isi = entry.isi.trim();

    if (!judul && !isi) continue;

    try {
      items.push(validateMaterialInput({ judul, isi }));
    } catch (error) {
      return { error: error.message || 'Materi tidak valid.' };
    }
  }

  return { items };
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

function StatusSelect({ id, value, onChange, stacked = false }) {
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
      className={`absolute top-full z-30 mt-1.5 rounded-xl border border-line bg-paper p-1 shadow-[0_18px_40px_-24px_rgba(43,36,51,0.45)] ${
        stacked ? 'left-0 right-0' : 'right-0 w-56'
      }`}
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
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] transition focus:outline-none ${
                  selected
                    ? 'bg-lilac-50 font-semibold text-ink'
                    : 'text-ink-soft hover:bg-cream/70 hover:text-ink focus-visible:bg-cream/70 focus-visible:text-ink'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_META[option.value].dotClass}`}
                />
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {selected && <CheckIcon className="h-3 w-3 shrink-0 text-mint-700" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;

  if (stacked) {
    return (
      <div ref={containerRef} className="relative w-full">
        <label
          htmlFor={id}
          className="block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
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
          className="mt-1 flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-cream/50 px-3 py-2 text-left text-sm font-medium text-ink transition hover:border-lilac-300 focus:outline-none focus-visible:border-lilac-400 focus-visible:ring-2 focus-visible:ring-lilac-200"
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

  return (
    <div ref={containerRef} className="relative w-fit shrink-0">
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
        className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[10px] font-medium text-ink-soft transition hover:border-lilac-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-200"
      >
        <span className="text-ink-faint">Status</span>
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${current.dotClass}`} />
        <span className="font-semibold text-ink">{current.label}</span>
        <ChevronIcon
          className={`h-2.5 w-2.5 text-ink-faint transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {menu}
    </div>
  );
}

export default function QuickAdd({ defaultDate = '', onCreated, stacked = false }) {
  const { user, createTodo, notify } = useDashboard();
  const { refreshTodoCount } = useTaskLibrary();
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

  function handleStartDateChange(value) {
    setStartDate(value);

    if (value && (!endDate || endDate < value)) {
      setEndDate(value);
    }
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

    const cleanStartDate = startDate || null;
    const cleanEndDate = startDate ? resolvedEndDate || null : null;
    const cleanStartTime = startDate ? startTime || null : null;
    const cleanEndTime = startDate ? endTime || null : null;
    const cleanDescription = deskripsi.trim() || null;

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
      is_done: status === TODO_STATUS.SELESAI,
      startDate: cleanStartDate || '',
      startTime: cleanStartTime || '',
      endDate: cleanEndDate || '',
      endTime: cleanEndTime || '',
      foto: fotoFile, // <-- tambahkan baris ini di dalam object createTodo
    });

    if (!created) {
      setSubmitting(false);
      return;
    }

    const failures = [];

    for (const material of draftMaterials.items) {
      try {
        await addMaterial(created.id, user, material);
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

    if (draftMaterials.items.length > 0 || attachments.length > 0) {
      refreshTodoCount(created.id);
    }

    releaseDraftAttachments(attachments);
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
    }

    if (failures.length === 0) {
      const extras = [];

      if (draftMaterials.items.length > 0) {
        extras.push(`${draftMaterials.items.length} materi`);
      }
      if (attachments.length > 0) {
        extras.push(`${attachments.length} lampiran`);
      }

      if (extras.length > 0) {
        notify(`Tugas beserta ${extras.join(' dan ')} ditambahkan.`, 'success', {
          force: true,
        });
      }
    }

    onCreated?.(created);
  }

  const feedback = formError ? (
    <p role="alert" className="mt-2 text-[10px] font-medium text-rose-600">
      {formError}
    </p>
  ) : (
    <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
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
      disabled={submitting}
    />
  );

  if (stacked) {
    return (
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[22px] border border-line bg-paper p-4 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint-100 text-mint-700">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <label
            htmlFor="quick-add-title"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint"
          >
            Tugas baru
          </label>
        </div>

        <div className="mt-3 space-y-2">
          <input
            id="quick-add-title"
            type="text"
            required
            maxLength={255}
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Apa yang mau dibereskan?"
            className={`${calendarFieldClass} py-2.5 text-sm font-medium text-ink`}
          />
          <div>
            <label htmlFor="quick-add-description" className="sr-only">
              Deskripsi tugas
            </label>
            <input
              id="quick-add-description"
              type="text"
              value={deskripsi}
              onChange={(event) => setDeskripsi(event.target.value)}
              placeholder="Catatan tambahan (opsional)"
              className={`${calendarFieldClass} py-2 text-xs text-ink-soft`}
            />
          </div>
        </div>

        <div className="mt-3">
          <StatusSelect
            id="quick-add-status"
            value={status}
            onChange={setStatus}
            stacked
          />
        </div>

        <div className="mt-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint">
            Jadwal
          </p>
          <div className="mt-2 space-y-2">
            <div>
              <label
                htmlFor="quick-add-start-date"
                className="block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Tanggal mulai
              </label>
              <input
                id="quick-add-start-date"
                type="date"
                min={todayKey()}
                value={startDate}
                onChange={(event) => handleStartDateChange(event.target.value)}
                className={`${calendarFieldClass} mt-1 py-2 text-sm text-ink-soft`}
              />
            </div>
            <div>
              <label
                htmlFor="quick-add-start-time"
                className="block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Jam mulai
              </label>
              <input
                id="quick-add-start-time"
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                disabled={!startDate}
                className={`${calendarFieldClass} mt-1 py-2 text-sm text-ink-soft`}
              />
            </div>
            <div>
              <label
                htmlFor="quick-add-end-date"
                className="block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Tanggal selesai
              </label>
              <input
                id="quick-add-end-date"
                type="date"
                min={startDate || todayKey()}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                disabled={!startDate}
                className={`${calendarFieldClass} mt-1 py-2 text-sm text-ink-soft`}
              />
            </div>
            <div>
              <label
                htmlFor="quick-add-end-time"
                className="block text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint"
              >
                Jam selesai
              </label>
              <input
                id="quick-add-end-time"
                type="time"
                min={endDate === startDate && startTime ? startTime : undefined}
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                disabled={!startDate}
                className={`${calendarFieldClass} mt-1 py-2 text-sm text-ink-soft`}
              />
            </div>
          </div>
        </div>

        {libraryField}

        {feedback}

        <button
          type="submit"
          disabled={submitting || !judul.trim()}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-mint-700 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-mint-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-faint disabled:ring-1 disabled:ring-inset disabled:ring-line"
        >
          {submitting ? 'Menyimpan...' : 'Simpan tugas'}
          {!submitting && (
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
              <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[22px] border border-line bg-paper p-4 shadow-[0_24px_60px_-48px_rgba(43,36,51,0.6)] sm:p-5"
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-6 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint-100 text-mint-700">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>

        <div className="min-w-0 flex-1">
          <label
            htmlFor="quick-add-title"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint"
          >
            Tugas baru
          </label>
          <input
            id="quick-add-title"
            type="text"
            required
            maxLength={255}
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Apa yang mau dibereskan?"
            className="mt-1 w-full border-0 bg-transparent p-0 text-base font-medium text-ink placeholder:text-ink-faint/80 focus:outline-none focus:ring-0"
          />

          <div className="mt-2.5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <label htmlFor="quick-add-description" className="sr-only">
                    Deskripsi tugas
                  </label>
                  <input
                    id="quick-add-description"
                    type="text"
                    value={deskripsi}
                    onChange={(event) => setDeskripsi(event.target.value)}
                    placeholder="Catatan tambahan (opsional)"
                    className="w-full min-w-0 border-0 bg-transparent p-0 text-xs text-ink-soft placeholder:text-ink-faint/80 focus:outline-none focus:ring-0"
                  />
                </div>

                <StatusSelect id="quick-add-status" value={status} onChange={setStatus} />
              </div>

              <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                Jadwal
              </p>

              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-cream/60 px-2.5 py-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-lilac-600">
                    Mulai
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <label htmlFor="quick-add-start-date" className="sr-only">
                      Tanggal mulai
                    </label>
                    <input
                      id="quick-add-start-date"
                      type="date"
                      min={todayKey()}
                      value={startDate}
                      onChange={(event) => handleStartDateChange(event.target.value)}
                      className={`${scheduleFieldClass} min-w-0 flex-1`}
                    />
                    <label htmlFor="quick-add-start-time" className="sr-only">
                      Jam mulai
                    </label>
                    <input
                      id="quick-add-start-time"
                      type="time"
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                      disabled={!startDate}
                      className={`${scheduleFieldClass} w-[6.4rem] shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-cream/60 px-2.5 py-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-lilac-600">
                    Selesai
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <label htmlFor="quick-add-end-date" className="sr-only">
                      Tanggal selesai
                    </label>
                    <input
                      id="quick-add-end-date"
                      type="date"
                      min={startDate || todayKey()}
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      disabled={!startDate}
                      className={`${scheduleFieldClass} min-w-0 flex-1 disabled:cursor-not-allowed disabled:opacity-50`}
                    />
                    <label htmlFor="quick-add-end-time" className="sr-only">
                      Jam selesai
                    </label>
                    <input
                      id="quick-add-end-time"
                      type="time"
                      min={endDate === startDate && startTime ? startTime : undefined}
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
                      disabled={!startDate}
                      className={`${scheduleFieldClass} w-[6.4rem] shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
                    />
                  </div>
                </div>
              </div>

              {libraryField}

              {feedback}
            </div>

            <button
              type="submit"
              disabled={submitting || !judul.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-end rounded-full bg-mint-700 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-mint-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-faint disabled:ring-1 disabled:ring-inset disabled:ring-line"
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
      </div>
    </form>
  );
}
