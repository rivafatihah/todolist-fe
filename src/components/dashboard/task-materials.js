'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeDateTime } from '@/lib/api';
import {
  formatCompletionDateTime,
  formatScheduleRange,
  getMaterialSchedule,
  getScheduleValidationMessage,
  getTodoSchedule,
  isMaterialOverdue,
  isMaterialScheduleCustom,
  normalizeScheduleEntry,
} from '@/lib/calendar';
import {
  getMaterialActualStartValidationError,
  getMaterialScheduleConflict,
  getMaterialStartValidationError,
} from '@/lib/schedule-guard';
import {
  MATERIAL_IMAGE_ACCEPT,
  MATERIAL_LIMITS,
  formatFileSize,
  getMaterialImageBlob,
  listMaterials,
  validateMaterialImage,
  validateMaterialInput,
} from '@/lib/task-library';
import { STATUS_META, TODO_STATUS, getMaterialStatus } from '@/lib/todo-status';
import ActualStartDialog from './actual-start-dialog';
import AlertDialog from './alert-dialog';
import CompletionDialog from './completion-dialog';
import ConfirmDialog from './confirm-dialog';
import { useDashboard } from './dashboard-provider';
import MaterialScheduleFields from './material-schedule-fields';
import { useTaskLibrary } from './task-library-provider';

const fieldClass =
  'block w-full rounded-xl border border-line bg-cream/50 px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition focus:border-lilac-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-lilac-200 disabled:cursor-not-allowed disabled:opacity-60';

let imageDraftSequence = 0;

function nextImageDraftId() {
  imageDraftSequence += 1;
  return `material-image-draft-${imageDraftSequence}`;
}

function buildDraftImage(file) {
  const meta = validateMaterialImage(file);

  return {
    id: nextImageDraftId(),
    file,
    meta,
    previewUrl: URL.createObjectURL(file),
  };
}

function releaseDraftImages(items) {
  for (const image of items || []) {
    if (image?.previewUrl) URL.revokeObjectURL(image.previewUrl);
  }
}

function collectImageDrafts(files, remaining) {
  const accepted = [];
  const failures = [];

  for (const file of files) {
    if (accepted.length >= remaining) {
      failures.push(`Maksimal ${MATERIAL_LIMITS.imagesPerMaterial} gambar per materi.`);
      break;
    }

    try {
      accepted.push(buildDraftImage(file));
    } catch (error) {
      failures.push(error.message || `Gagal menambahkan "${file.name}".`);
    }
  }

  return { accepted, failures };
}

async function buildMaterialImageUrls(materials) {
  const urls = {};

  await Promise.all(
    materials.flatMap((material) => material.images || []).map(async (image) => {
      try {
        const blob = await getMaterialImageBlob(image.id);
        if (blob) urls[image.id] = URL.createObjectURL(blob);
      } catch {
        return;
      }
    })
  );

  return urls;
}

function releaseUrls(urls) {
  Object.values(urls || {}).forEach((url) => URL.revokeObjectURL(url));
}

function buildMaterialSchedule(values) {
  if (values.followTask || !values.startDate) return null;

  return normalizeScheduleEntry({
    startDate: values.startDate,
    startTime: values.startTime,
    endDate: values.endDate || values.startDate,
    endTime: values.endTime,
  });
}

function toPlanDateTimeRange(materialSchedule, taskEntry) {
  const source = materialSchedule || taskEntry;
  if (!source?.startDate) {
    return { plan_start_at: null, plan_end_at: null };
  }

  const startTime = source.startTime || '00:00:00';
  const endDate = source.endDate || source.startDate;
  const endTime = source.endTime || '23:59:59';

  return {
    plan_start_at: normalizeDateTime(`${source.startDate} ${startTime}`),
    plan_end_at: normalizeDateTime(`${endDate} ${endTime}`),
  };
}

function normalizeServerMaterial(item, index = 0) {
  const judul = item.judul_materi ?? item.judul ?? '';
  const startedAt = item.actual_start_at ?? item.startedAt ?? null;
  const completedAt = item.actual_end_at ?? item.completedAt ?? null;
  const planStart = item.plan_start_at ?? null;
  const planEnd = item.plan_end_at ?? null;

  let schedule = item.schedule || null;
  if (!schedule && planStart) {
    const [startDate, startTimeRaw] = String(planStart).split(' ');
    const [endDateRaw, endTimeRaw] = String(planEnd || planStart).split(' ');
    schedule = normalizeScheduleEntry({
      startDate,
      startTime: (startTimeRaw || '').slice(0, 5),
      endDate: endDateRaw || startDate,
      endTime: (endTimeRaw || '').slice(0, 5),
    });
  }

  return {
    ...item,
    id: item.id,
    urutan: item.urutan ?? index + 1,
    judul,
    isi: item.isi ?? '',
    schedule,
    startedAt,
    completedAt,
    images: Array.isArray(item.images) ? item.images : [],
  };
}

function getMaterialScheduleError(values) {
  if (values.followTask) return '';

  if (!values.startDate) {
    return 'Tanggal mulai materi wajib diisi bila tidak mengikuti jadwal tugas.';
  }

  return getScheduleValidationMessage({
    startDate: values.startDate,
    startTime: values.startTime,
    endDate: values.endDate || values.startDate,
    endTime: values.endTime,
  });
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path d="M5 3.5v9l7-4.5-7-4.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path d="M5.5 3.5v9M10.5 3.5v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <path
        d="m3 11.5-.4 2 2-.4 7.2-7.2-1.6-1.6L3 11.5ZM10.8 3.7l1.5-1.5 1.5 1.5-1.5 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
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

function CalendarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 2.5v2M11 2.5v2M2.5 6.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function ImageUploadIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <rect x="2.5" y="3" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="6" cy="6.5" r="1" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="m3.5 11 2.8-2.8 2 2 1.5-1.5 2.7 2.7"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MaterialImageField({ id, count, max, disabled = false, onChange, children }) {
  const limitReached = count >= max;
  const unavailable = disabled || limitReached;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">
          Gambar materi
        </p>
        <p className="text-xs tabular-nums text-ink-faint">
          {count}/{max} gambar · maks {formatFileSize(5 * 1024 * 1024)}
        </p>
      </div>
      <label
        htmlFor={id}
        className={`mt-2 flex items-center justify-between gap-3 rounded-xl border border-dashed px-3.5 py-3 transition ${
          unavailable
            ? 'pointer-events-none border-line/70 bg-cream/20 opacity-60'
            : 'cursor-pointer border-line bg-cream/35 hover:border-lilac-300 hover:bg-lilac-50/60'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper text-lilac-600 ring-1 ring-line/80">
            <ImageUploadIcon />
          </span>
          <span className="min-w-0 text-left">
            <span className="block text-xs font-semibold text-ink-soft">
              {limitReached ? 'Batas gambar tercapai' : 'Pilih gambar'}
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-ink-faint">
              Opsional · pilih beberapa gambar sekaligus
            </span>
          </span>
        </span>
      </label>
      <input
        id={id}
        type="file"
        multiple
        accept={MATERIAL_IMAGE_ACCEPT}
        disabled={unavailable}
        onChange={onChange}
        className="sr-only"
      />
      {children}
    </div>
  );
}

function MaterialCheckbox({ material, done, disabled, onToggle }) {
  return (
    <label
      title={
        disabled
          ? 'Tugas sudah selesai; materi terkunci.'
          : done
            ? 'Buka kembali materi ini'
            : 'Tandai materi ini selesai'
      }
      className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <input
        type="checkbox"
        checked={done}
        onChange={onToggle}
        disabled={disabled}
        aria-label={
          done
            ? `Buka kembali materi "${material.judul || 'tanpa judul'}"`
            : `Tandai materi "${material.judul || 'tanpa judul'}" selesai`
        }
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lilac-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper ${
          done
            ? 'border-primary bg-primary text-on-primary'
            : 'border-ink/30 bg-paper hover:border-ink/50'
        }`}
      >
        {done && (
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none">
            <path
              d="m3.4 8.3 3 3 6.2-6.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
    </label>
  );
}

function MaterialStatus({ status }) {
  const meta = STATUS_META[status];

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${meta.textClass}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.shortLabel}
    </span>
  );
}

function ImageThumbnails({ images, imageUrls, onPreview, disabled = false }) {
  if (!images?.length) return null;

  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {images.map((image) => (
        <li
          key={image.id}
          className="relative h-20 w-20 overflow-hidden rounded-xl border border-line bg-lilac-50"
        >
          <button
            type="button"
            onClick={() => onPreview(image.id)}
            disabled={disabled}
            aria-label={`Lihat gambar "${image.name || 'materi'}"`}
            className="relative block h-full w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lilac-400 disabled:cursor-default"
          >
            {imageUrls[image.id] ? (
              <Image
                src={imageUrls[image.id]}
                alt={image.name || 'Gambar materi'}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-[10px] text-ink-faint">
                Memuat...
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function TaskMaterials({ todo, readOnly = false }) {
  const {
    notify,
    schedule,
    updateTodo,
    refreshTodos,
    addMateri,
    startMateri,
    finishMateri,
    removeMateri,
  } = useDashboard();
  const { refreshTodoCount } = useTaskLibrary();

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageUrls, setImageUrls] = useState({});
  const [previewImageId, setPreviewImageId] = useState(null);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [followTask, setFollowTask] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [newImages, setNewImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editJudul, setEditJudul] = useState('');
  const [editIsi, setEditIsi] = useState('');
  const [editFollowTask, setEditFollowTask] = useState(true);
  const [editStartDate, setEditStartDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [editNewImages, setEditNewImages] = useState([]);
  const [editRemoveImageIds, setEditRemoveImageIds] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [startingMaterial, setStartingMaterial] = useState(null);
  const [completingMaterial, setCompletingMaterial] = useState(null);
  const [reopenTarget, setReopenTarget] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [scheduleAlert, setScheduleAlert] = useState('');
  const [startAlert, setStartAlert] = useState('');

  const imageUrlsRef = useRef({});
  const mountedRef = useRef(true);
  const addDraftRef = useRef([]);
  const editDraftRef = useRef([]);

  const taskEntry = getTodoSchedule(todo, schedule);

  const revokeAllUrls = useCallback(() => {
    releaseUrls(imageUrlsRef.current);
    imageUrlsRef.current = {};
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    addDraftRef.current = newImages;
  }, [newImages]);

  useEffect(() => {
    editDraftRef.current = editNewImages;
  }, [editNewImages]);

  useEffect(
    () => () => {
      releaseDraftImages(addDraftRef.current);
      releaseDraftImages(editDraftRef.current);
    },
    []
  );

  const loadMaterialsForTodo = useCallback(async (currentTodo) => {
    if (Array.isArray(currentTodo?.materi)) {
      const normalized = currentTodo.materi.map((item, idx) =>
        normalizeServerMaterial(item, idx)
      );
      return normalized;
    }
    return listMaterials(currentTodo.id);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const rows = await loadMaterialsForTodo(todo);
        const urls = await buildMaterialImageUrls(rows);

        if (cancelled) {
          releaseUrls(urls);
          return;
        }

        revokeAllUrls();
        imageUrlsRef.current = urls;
        setImageUrls(urls);
        setMaterials(rows);
        setError('');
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
  }, [todo, loadMaterialsForTodo, revokeAllUrls]);

  useEffect(() => () => revokeAllUrls(), [revokeAllUrls]);

  async function reloadMaterials(latestTodos) {
    const targetTodo =
      latestTodos?.find((item) => item.id === todo.id) || todo;
    const rows = await loadMaterialsForTodo(targetTodo);
    const urls = await buildMaterialImageUrls(rows);

    if (!mountedRef.current) {
      releaseUrls(urls);
      return rows;
    }

    revokeAllUrls();
    imageUrlsRef.current = urls;
    setImageUrls(urls);
    setMaterials(rows);
    setPreviewImageId((current) => (current && !urls[current] ? null : current));
    return rows;
  }

  async function refreshAfterMutation() {
    const latestTodos = await refreshTodos();
    refreshTodoCount(todo.id);
    return reloadMaterials(latestTodos);
  }

  async function extendTaskTo(nextSchedule) {
    const saved = await updateTodo(todo.id, { schedule: nextSchedule, silent: true });
    if (!saved) {
      setError('Gagal memperpanjang jadwal tugas.');
    }
    return saved;
  }

  function reportError(message) {
    setError(message);
    notify(message, 'error', { force: true });
  }

  function reportScheduleError(message) {
    setError(message);
    setScheduleAlert(message);
  }

  function resetAddForm() {
    setJudul('');
    setIsi('');
    setFollowTask(true);
    setStartDate('');
    setStartTime('');
    setEndDate('');
    setEndTime('');
    setNewImages([]);
  }

  function resetEditForm() {
    setEditingId(null);
    setEditJudul('');
    setEditIsi('');
    setEditFollowTask(true);
    setEditStartDate('');
    setEditStartTime('');
    setEditEndDate('');
    setEditEndTime('');
    setEditNewImages([]);
    setEditRemoveImageIds([]);
  }

  function handleAddFollowChange(checked) {
    setFollowTask(checked);
    if (!checked && !startDate && taskEntry) {
      setStartDate(taskEntry.startDate);
      setStartTime(taskEntry.startTime || '');
      setEndDate(taskEntry.endDate);
      setEndTime(taskEntry.endTime || '');
    }
  }

  function handleEditFollowChange(checked) {
    setEditFollowTask(checked);
    if (!checked && !editStartDate && taskEntry) {
      setEditStartDate(taskEntry.startDate);
      setEditStartTime(taskEntry.startTime || '');
      setEditEndDate(taskEntry.endDate);
      setEditEndTime(taskEntry.endTime || '');
    }
  }

  function handleAddImageFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (readOnly || !files.length) return;

    const remaining = MATERIAL_LIMITS.imagesPerMaterial - newImages.length;
    if (remaining <= 0) {
      reportError(`Maksimal ${MATERIAL_LIMITS.imagesPerMaterial} gambar per materi.`);
      return;
    }

    const { accepted, failures } = collectImageDrafts(files, remaining);
    if (accepted.length > 0) {
      setNewImages((prev) => [...prev, ...accepted]);
      setError('');
    }
    if (failures.length > 0) {
      reportError(
        failures.length > 1
          ? `${failures[0]} (${failures.length} file dilewati.)`
          : failures[0]
      );
    }
  }

  function handleEditImageFiles(material, event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    const keptExisting = (material.images || []).filter(
      (image) => !editRemoveImageIds.includes(image.id)
    ).length;
    const remaining =
      MATERIAL_LIMITS.imagesPerMaterial - keptExisting - editNewImages.length;

    if (remaining <= 0) {
      reportError(`Maksimal ${MATERIAL_LIMITS.imagesPerMaterial} gambar per materi.`);
      return;
    }

    const { accepted, failures } = collectImageDrafts(files, remaining);
    if (accepted.length > 0) {
      setEditNewImages((prev) => [...prev, ...accepted]);
      setError('');
    }
    if (failures.length > 0) {
      reportError(
        failures.length > 1
          ? `${failures[0]} (${failures.length} file dilewati.)`
          : failures[0]
      );
    }
  }

  function removeNewImage(imageId) {
    setNewImages((prev) => {
      const target = prev.find((image) => image.id === imageId);
      if (target) releaseDraftImages([target]);
      return prev.filter((image) => image.id !== imageId);
    });
  }

  function removeEditNewImage(imageId) {
    setEditNewImages((prev) => {
      const target = prev.find((image) => image.id === imageId);
      if (target) releaseDraftImages([target]);
      return prev.filter((image) => image.id !== imageId);
    });
  }

  async function persistAdd(materialSchedule) {
    setSubmitting(true);
    setError('');

    try {
      const planRange = toPlanDateTimeRange(materialSchedule, taskEntry);
      const created = await addMateri(todo.id, {
        judul_materi: judul.trim() || 'Materi tanpa judul',
        urutan: materials.length + 1,
        ...planRange,
      });
      if (!created) return;

      releaseDraftImages(newImages);
      resetAddForm();
      await refreshAfterMutation();
    } catch (err) {
      reportError(err.message || 'Gagal menambah materi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (readOnly || submitting) return;

    try {
      validateMaterialInput({ judul, isi, imageCount: newImages.length });
    } catch (err) {
      reportError(err.message || 'Materi tidak valid.');
      return;
    }

    const values = { followTask, startDate, startTime, endDate, endTime };
    const scheduleError = getMaterialScheduleError(values);
    if (scheduleError) {
      reportError(scheduleError);
      return;
    }

    const materialSchedule = buildMaterialSchedule(values);
    const plan = getMaterialScheduleConflict(materialSchedule, taskEntry);

    if (plan?.mode === 'invalid') {
      reportScheduleError(plan.message);
      return;
    }

    if (plan?.mode === 'prompt') {
      setConflict({
        type: 'add',
        schedule: materialSchedule,
        proposed: plan.proposed,
        label: judul.trim() || 'materi baru',
      });
      return;
    }

    if (plan?.mode === 'auto') {
      const saved = await extendTaskTo(plan.proposed);
      if (!saved) return;
    }

    await persistAdd(materialSchedule);
  }

  function startEdit(material) {
    if (readOnly || savingId) return;

    const custom = isMaterialScheduleCustom(material);
    const effective = getMaterialSchedule(material, taskEntry);

    setEditingId(material.id);
    setEditJudul(material.judul || '');
    setEditIsi(material.isi || '');
    setEditFollowTask(!custom);
    setEditStartDate(custom ? material.schedule?.startDate || '' : effective?.startDate || '');
    setEditStartTime(custom ? material.schedule?.startTime || '' : effective?.startTime || '');
    setEditEndDate(custom ? material.schedule?.endDate || '' : effective?.endDate || '');
    setEditEndTime(custom ? material.schedule?.endTime || '' : effective?.endTime || '');
    setEditNewImages([]);
    setEditRemoveImageIds([]);
    setError('');
  }

  function cancelEdit() {
    releaseDraftImages(editNewImages);
    resetEditForm();
    setError('');
  }

  async function persistEdit(materialId, values) {
    setSavingId(materialId);
    setError('');

    try {
      const planRange = toPlanDateTimeRange(values.schedule, taskEntry);
      const ok = await updateTodo(todo.id, {
        materi_update: {
          id: materialId,
          judul_materi: values.judul.trim() || 'Materi tanpa judul',
          ...planRange,
        },
        silent: true,
      });
      if (!ok) return;

      releaseDraftImages(values.newImages);
      resetEditForm();
      await refreshAfterMutation();
      notify('Materi diperbarui.');
    } catch (err) {
      reportError(err.message || 'Gagal menyimpan materi.');
    } finally {
      setSavingId(null);
    }
  }

  async function handleSaveEdit(material) {
    if (readOnly || savingId) return;

    const keptExisting = (material.images || []).filter(
      (image) => !editRemoveImageIds.includes(image.id)
    ).length;

    try {
      validateMaterialInput({
        judul: editJudul,
        isi: editIsi,
        imageCount: keptExisting + editNewImages.length,
      });
    } catch (err) {
      reportError(err.message || 'Materi tidak valid.');
      return;
    }

    const values = {
      followTask: editFollowTask,
      startDate: editStartDate,
      startTime: editStartTime,
      endDate: editEndDate,
      endTime: editEndTime,
    };
    const scheduleError = getMaterialScheduleError(values);
    if (scheduleError) {
      reportError(scheduleError);
      return;
    }

    const materialSchedule = buildMaterialSchedule(values);
    const plan = getMaterialScheduleConflict(materialSchedule, taskEntry);
    const payload = {
      judul: editJudul,
      isi: editIsi,
      schedule: materialSchedule,
      newImages: editNewImages,
      removeImageIds: editRemoveImageIds,
    };

    if (plan?.mode === 'invalid') {
      reportScheduleError(plan.message);
      return;
    }

    if (plan?.mode === 'prompt') {
      setConflict({
        type: 'edit',
        materialId: material.id,
        values: payload,
        proposed: plan.proposed,
        label: material.judul || 'materi',
      });
      return;
    }

    if (plan?.mode === 'auto') {
      const saved = await extendTaskTo(plan.proposed);
      if (!saved) return;
    }

    await persistEdit(material.id, payload);
  }

  async function persistComplete(materialId, { completedAt, label }) {
    setSavingId(materialId);
    setError('');

    try {
      const updated = await finishMateri(
        todo.id,
        materialId,
        normalizeDateTime(completedAt)
      );
      if (!updated) {
        return { ok: false, error: 'Gagal menyelesaikan materi.' };
      }

      setCompletingMaterial(null);
      const rows = await refreshAfterMutation();
      const remaining = rows.filter(
        (material) => getMaterialStatus(material) !== TODO_STATUS.SELESAI
      ).length;
      const message =
        remaining === 0
          ? 'Semua materi selesai. Sekarang kamu bisa menandai tugas selesai.'
          : `Materi "${label || 'tanpa judul'}" selesai.`;
      notify(message, 'success', { force: remaining === 0 });
      return { ok: true };
    } catch (err) {
      const message = err.message || 'Gagal menyelesaikan materi.';
      reportError(message);
      return { ok: false, error: message };
    } finally {
      setSavingId(null);
    }
  }

  async function handleCompleteConfirm(payload) {
    const material = completingMaterial;
    if (!material) return { ok: false };

    if (payload.scheduleChanged && payload.schedule) {
      const plan = getMaterialScheduleConflict(payload.schedule, taskEntry);

      if (plan?.mode === 'invalid') {
        return { ok: false, error: plan.message };
      }

      if (plan?.mode === 'prompt') {
        setConflict({
          type: 'complete',
          materialId: material.id,
          completedAt: payload.completedAt,
          schedule: payload.schedule,
          proposed: plan.proposed,
          label: material.judul || 'materi',
        });
        setCompletingMaterial(null);
        return { ok: true };
      }

      if (plan?.mode === 'auto') {
        const saved = await extendTaskTo(plan.proposed);
        if (!saved) return { ok: false, error: 'Gagal memperpanjang jadwal tugas.' };
      }
    }

    return persistComplete(material.id, {
      completedAt: payload.completedAt,
      label: material.judul,
    });
  }

  async function handleReopenConfirm() {
    const material = reopenTarget;
    if (!material || savingId) return;

    setReopenTarget(null);
    setSavingId(material.id);
    setError('');

    try {
      await updateTodo(todo.id, {
        materi_reopen_id: material.id,
        silent: true,
      });
      await refreshAfterMutation();
      notify('Materi dibuka kembali.');
    } catch (err) {
      reportError(err.message || 'Gagal membuka kembali materi.');
    } finally {
      setSavingId(null);
    }
  }

  async function handleToggleStart(material) {
    if (readOnly || savingId) return;

    const current = getMaterialStatus(material);
    if (current === TODO_STATUS.SEDANG || (current === TODO_STATUS.DITUNDA && material.startedAt)) {
      notify('Perubahan jeda/lanjut materi mengikuti sinkronisasi backend.', 'success');
      await refreshAfterMutation();
      return;
    }

    const startError = getMaterialActualStartValidationError(
      getMaterialSchedule(material, taskEntry)
    );

    if (startError) {
      setStartAlert(startError);
      return;
    }

    setStartingMaterial({
      material,
      startedAt: new Date().toISOString(),
    });
  }

  async function handleStartConfirm(actualStartedAt) {
    const target = startingMaterial;
    if (!target || savingId) return { ok: false };

    const startError = getMaterialActualStartValidationError(
      getMaterialSchedule(target.material, taskEntry)
    );

    if (startError) {
      setStartingMaterial(null);
      setStartAlert(startError);
      return { ok: false, error: startError };
    }

    setSavingId(target.material.id);
    setError('');

    try {
      const updated = await startMateri(
        todo.id,
        target.material.id,
        normalizeDateTime(actualStartedAt)
      );
      if (!updated) {
        return { ok: false, error: 'Gagal memulai materi.' };
      }

      setStartingMaterial(null);
      await refreshAfterMutation();
      return { ok: true };
    } catch (err) {
      const message = err.message || 'Gagal memulai materi.';
      reportError(message);
      return { ok: false, error: message };
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(material) {
    if (readOnly || deletingId) return;

    setDeletingId(material.id);
    setError('');

    try {
      const ok = await removeMateri(todo.id, material.id);
      if (!ok) return;

      await refreshAfterMutation();
      setConfirmId(null);
    } catch (err) {
      reportError(err.message || 'Gagal menghapus materi.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleConflictConfirm() {
    const current = conflict;
    if (!current) return;

    setConflict(null);

    if (current.type === 'add') {
      const saved = await extendTaskTo(current.proposed);
      if (!saved) return;
      await persistAdd(current.schedule);
      return;
    }

    if (current.type === 'edit') {
      const saved = await extendTaskTo(current.proposed);
      if (!saved) return;
      await persistEdit(current.materialId, current.values);
      return;
    }

    if (current.type === 'complete') {
      const saved = await extendTaskTo(current.proposed);
      if (!saved) return;
      await persistComplete(current.materialId, {
        completedAt: current.completedAt,
        label: current.label,
      });
    }
  }

  function handleMaterialCheckbox(material) {
    if (readOnly || savingId === material.id) return;

    if (getMaterialStatus(material) === TODO_STATUS.SELESAI) {
      setReopenTarget(material);
      return;
    }

    setCompletingMaterial(material);
  }

  const limitReached = materials.length >= MATERIAL_LIMITS.perTodo;
  const previewImage = previewImageId
    ? materials
        .flatMap((material) => material.images || [])
        .find((image) => image.id === previewImageId)
    : null;
  const previewUrl = previewImageId ? imageUrls[previewImageId] : null;

  const addScheduleValues = { followTask, startDate, startTime, endDate, endTime };
  const addScheduleError = getMaterialScheduleError(addScheduleValues);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs leading-relaxed text-ink-faint">
          {materials.length} dari {MATERIAL_LIMITS.perTodo} materi tersimpan. Gambar di materi
          ikut jadwal &amp; ceklis materi; gambar tanpa jadwal gunakan Lampiran.
        </p>
      </div>

      {readOnly && (
        <p className="mt-3 rounded-xl border border-line bg-cream/40 px-3 py-2 text-xs leading-relaxed text-ink-soft">
          Tugas sudah selesai; materi terkunci dan hanya bisa dilihat.
        </p>
      )}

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
                : 'Simpan rangkuman, referensi, gambar, atau catatan panjang untuk tugas ini.'}
            </p>
          </div>
        ) : (
          <>
            {previewImage && previewUrl && (
              <div className="mb-4 rounded-2xl border border-line bg-cream/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-ink" title={previewImage.name}>
                    {previewImage.name || 'Gambar materi'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewImageId(null)}
                    className="rounded-full px-2 py-1 text-xs font-semibold text-ink-faint transition hover:bg-paper hover:text-ink"
                  >
                    Tutup
                  </button>
                </div>
                <div className="relative mt-2 h-64 w-full overflow-hidden rounded-xl bg-ink/5">
                  <Image
                    src={previewUrl}
                    alt={previewImage.name || 'Gambar materi'}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 640px"
                    className="object-contain"
                  />
                </div>
              </div>
            )}

            <ul className="space-y-3">
              {materials.map((material) => {
                const editing = !readOnly && editingId === material.id;
                const confirming = !readOnly && confirmId === material.id;
                const status = getMaterialStatus(material);
                const done = status === TODO_STATUS.SELESAI;
                const inProgress = status === TODO_STATUS.SEDANG;
                const deferred = status === TODO_STATUS.DITUNDA;
                const customSchedule = isMaterialScheduleCustom(material);
                const effectiveSchedule = getMaterialSchedule(material, taskEntry);
                const overdue = isMaterialOverdue(material, taskEntry);
                const keptImages = (material.images || []).filter(
                  (image) => !editRemoveImageIds.includes(image.id)
                );

                return (
                  <li key={material.id} className="rounded-2xl border border-line bg-paper p-3.5">
                    {editing ? (
                      <div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lilac-600">
                            Edit materi
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-faint">
                            Perbarui isi, jadwal, atau gambar materi.
                          </p>
                        </div>

                        <div className="mt-4 space-y-3">
                          <label className="block">
                            <span className="text-xs font-medium text-ink-soft">
                              Judul materi{' '}
                              <span className="font-normal text-ink-faint">(opsional)</span>
                            </span>
                            <input
                              type="text"
                              maxLength={MATERIAL_LIMITS.titleLength}
                              value={editJudul}
                              onChange={(event) => setEditJudul(event.target.value)}
                              placeholder="Judul materi (opsional)"
                              className={`${fieldClass} mt-1.5`}
                            />
                          </label>
                          <div>
                            <label className="block">
                              <span className="text-xs font-medium text-ink-soft">Isi materi</span>
                              <textarea
                                rows={6}
                                maxLength={MATERIAL_LIMITS.contentLength}
                                value={editIsi}
                                onChange={(event) => setEditIsi(event.target.value)}
                                className={`${fieldClass} mt-1.5 resize-y`}
                              />
                            </label>
                            <div className="mt-1 text-right text-xs tabular-nums text-ink-faint">
                              {editIsi.length.toLocaleString('id-ID')} /{' '}
                              {MATERIAL_LIMITS.contentLength.toLocaleString('id-ID')}
                            </div>
                          </div>
                        </div>

                        <MaterialScheduleFields
                          idPrefix={`material-edit-${material.id}`}
                          followTask={editFollowTask}
                          onFollowTaskChange={handleEditFollowChange}
                          startDate={editStartDate}
                          startTime={editStartTime}
                          endDate={editEndDate}
                          endTime={editEndTime}
                          onChange={(field, value) => {
                            if (field === 'startDate') setEditStartDate(value);
                            else if (field === 'startTime') setEditStartTime(value);
                            else if (field === 'endDate') setEditEndDate(value);
                            else if (field === 'endTime') setEditEndTime(value);
                          }}
                          taskEntry={taskEntry}
                          disabled={savingId === material.id}
                        />

                        <MaterialImageField
                          id={`material-edit-images-${material.id}`}
                          count={keptImages.length + editNewImages.length}
                          max={MATERIAL_LIMITS.imagesPerMaterial}
                          disabled={savingId === material.id}
                          onChange={(event) => handleEditImageFiles(material, event)}
                        >
                          {((material.images || []).length > 0 ||
                            editNewImages.length > 0) && (
                            <ul className="mt-2 flex flex-wrap gap-2">
                              {(material.images || []).map((image) => {
                                const removed = editRemoveImageIds.includes(image.id);
                                return (
                                  <li
                                    key={image.id}
                                    className={`relative h-16 w-16 overflow-hidden rounded-lg border border-line bg-lilac-50 ${
                                      removed ? 'opacity-40' : ''
                                    }`}
                                  >
                                    {imageUrls[image.id] && (
                                      <Image
                                        src={imageUrls[image.id]}
                                        alt={image.name || 'Gambar materi'}
                                        fill
                                        unoptimized
                                        sizes="64px"
                                        className="object-cover"
                                      />
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditRemoveImageIds((prev) =>
                                          prev.includes(image.id)
                                            ? prev.filter((id) => id !== image.id)
                                            : [...prev, image.id]
                                        )
                                      }
                                      disabled={savingId === material.id}
                                      aria-label={
                                        removed
                                          ? `Batalkan hapus gambar "${image.name || 'materi'}"`
                                          : `Hapus gambar "${image.name || 'materi'}"`
                                      }
                                      className="absolute inset-x-1 bottom-1 rounded bg-ink/80 px-1 py-0.5 text-[10px] font-semibold text-cream transition hover:bg-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      {removed ? 'Batal' : 'Hapus'}
                                    </button>
                                  </li>
                                );
                              })}
                              {editNewImages.map((image) => (
                                <li
                                  key={image.id}
                                  className="relative h-16 w-16 overflow-hidden rounded-lg border border-line bg-lilac-50"
                                >
                                  <Image
                                    src={image.previewUrl}
                                    alt={image.meta.name}
                                    fill
                                    unoptimized
                                    sizes="64px"
                                    className="object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeEditNewImage(image.id)}
                                    disabled={savingId === material.id}
                                    aria-label={`Hapus gambar "${image.meta.name}"`}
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
                        </MaterialImageField>

                        <div className="mt-4 flex flex-col gap-2 border-t border-line/70 pt-4 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={savingId === material.id}
                            className="inline-flex min-h-9 w-full items-center justify-center rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-lilac-300 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(material)}
                            disabled={savingId === material.id}
                            className="inline-flex min-h-9 w-full items-center justify-center rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream transition hover:bg-lilac-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                          >
                            {savingId === material.id ? 'Menyimpan...' : 'Simpan perubahan'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-start gap-2.5">
                          <MaterialCheckbox
                            material={material}
                            done={done}
                            disabled={readOnly || savingId === material.id}
                            onToggle={() => handleMaterialCheckbox(material)}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`break-words text-sm font-semibold ${
                                    done
                                      ? 'text-ink-faint line-through decoration-mint-500/70'
                                      : 'text-ink'
                                  }`}
                                >
                                  {material.judul ||
                                    (material.isi ? 'Materi tanpa judul' : 'Materi gambar')}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                                  <MaterialStatus status={status} />
                                  {overdue && (
                                    <span className="rounded-full border border-danger-border bg-danger-surface px-2 py-0.5 font-semibold text-danger-text">
                                      Lewat jadwal
                                    </span>
                                  )}
                                  {material.startedAt && (
                                    <span>Mulai {formatCompletionDateTime(material.startedAt)}</span>
                                  )}
                                  {done && material.completedAt && (
                                    <span>Selesai {formatCompletionDateTime(material.completedAt)}</span>
                                  )}
                                </div>
                              </div>
                              {!readOnly && (
                                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                                  {!done && (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleStart(material)}
                                      disabled={savingId === material.id}
                                      title={
                                        inProgress
                                          ? 'Tunda pengerjaan materi'
                                          : deferred
                                            ? 'Lanjutkan mengerjakan materi'
                                            : 'Mulai mengerjakan materi'
                                      }
                                      className="inline-flex h-7 items-center gap-1 rounded-full border border-lilac-200 bg-lilac-50 px-2.5 text-xs font-semibold text-lilac-700 transition hover:border-lilac-300 hover:bg-lilac-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      {inProgress ? <PauseIcon /> : <PlayIcon />}
                                      <span>
                                        {inProgress
                                          ? 'Tunda pengerjaan'
                                          : deferred
                                            ? 'Lanjutkan mengerjakan'
                                            : 'Mulai mengerjakan'}
                                      </span>
                                    </button>
                                  )}
                                  {!done && (
                                    <button
                                      type="button"
                                      onClick={() => startEdit(material)}
                                      disabled={savingId === material.id}
                                      title="Edit materi"
                                      aria-label={`Edit materi "${material.judul || 'tanpa judul'}"`}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      <PencilIcon />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setConfirmId(material.id)}
                                    disabled={savingId === material.id}
                                    title="Hapus materi"
                                    aria-label={`Hapus materi "${material.judul || 'tanpa judul'}"`}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-danger-border bg-danger-surface text-danger-text transition hover:border-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    <TrashIcon />
                                  </button>
                                </div>
                              )}
                            </div>

                            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-faint">
                              <CalendarIcon />
                              {effectiveSchedule ? (
                                <>
                                  <span className="font-medium text-ink-soft">
                                    {customSchedule ? 'Jadwal sendiri' : 'Ikuti jadwal tugas'}
                                  </span>
                                  <span>·</span>
                                  <span>{formatScheduleRange(effectiveSchedule)}</span>
                                </>
                              ) : (
                                <span>Belum ada jadwal</span>
                              )}
                            </p>

                            {material.isi && (
                              <p
                                className={`mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed ${
                                  done ? 'text-ink-faint' : 'text-ink-soft'
                                }`}
                              >
                                {material.isi}
                              </p>
                            )}

                            <ImageThumbnails
                              images={material.images}
                              imageUrls={imageUrls}
                              onPreview={setPreviewImageId}
                            />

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
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {!readOnly && (
        <div className="mt-5 border-t border-line/70 pt-4">
          {limitReached ? (
            <p className="rounded-xl border border-lilac-200 bg-lilac-50/70 px-3 py-2 text-xs leading-relaxed text-ink-soft">
              Batas materi tercapai. Hapus salah satu materi untuk menambah yang baru.
            </p>
          ) : (
            <form
              onSubmit={handleAdd}
              noValidate
              className="rounded-2xl border border-line bg-paper p-4"
            >
              <div>
                <h3 className="font-display text-lg leading-tight text-ink">Materi baru</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-faint">
                  Tambahkan catatan, jadwal, atau gambar pendukung.
                </p>
              </div>

              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="text-xs font-medium text-ink-soft">
                    Judul materi{' '}
                    <span className="font-normal text-ink-faint">(opsional)</span>
                  </span>
                  <input
                    id={`material-title-${todo.id}`}
                    type="text"
                    maxLength={MATERIAL_LIMITS.titleLength}
                    value={judul}
                    onChange={(event) => setJudul(event.target.value)}
                    placeholder="Judul materi (opsional)"
                    className={`${fieldClass} mt-1.5`}
                  />
                </label>
                <div>
                  <label className="block">
                    <span className="text-xs font-medium text-ink-soft">Isi materi</span>
                    <textarea
                      id={`material-content-${todo.id}`}
                      rows={4}
                      maxLength={MATERIAL_LIMITS.contentLength}
                      value={isi}
                      onChange={(event) => setIsi(event.target.value)}
                      placeholder="Tulis materi, rangkuman, atau langkah pengerjaan..."
                      className={`${fieldClass} mt-1.5 resize-y`}
                    />
                  </label>
                  <div className="mt-1 flex items-center justify-end">
                    <span className="text-xs tabular-nums text-ink-faint">
                      {isi.length.toLocaleString('id-ID')} /{' '}
                      {MATERIAL_LIMITS.contentLength.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              <MaterialScheduleFields
                idPrefix={`material-add-${todo.id}`}
                followTask={followTask}
                onFollowTaskChange={handleAddFollowChange}
                startDate={startDate}
                startTime={startTime}
                endDate={endDate}
                endTime={endTime}
                onChange={(field, value) => {
                  if (field === 'startDate') setStartDate(value);
                  else if (field === 'startTime') setStartTime(value);
                  else if (field === 'endDate') setEndDate(value);
                  else if (field === 'endTime') setEndTime(value);
                }}
                taskEntry={taskEntry}
                disabled={submitting}
              />

              <MaterialImageField
                id={`material-add-images-${todo.id}`}
                count={newImages.length}
                max={MATERIAL_LIMITS.imagesPerMaterial}
                disabled={submitting}
                onChange={handleAddImageFiles}
              >
                {newImages.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {newImages.map((image) => (
                      <li
                        key={image.id}
                        className="relative h-16 w-16 overflow-hidden rounded-lg border border-line bg-lilac-50"
                      >
                        <Image
                          src={image.previewUrl}
                          alt={image.meta.name}
                          fill
                          unoptimized
                          sizes="64px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewImage(image.id)}
                          disabled={submitting}
                          aria-label={`Hapus gambar "${image.meta.name}"`}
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
              </MaterialImageField>

              <div className="mt-4 flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p
                  className={`text-xs leading-relaxed ${
                    addScheduleError ? 'font-medium text-danger-text' : 'text-ink-faint'
                  }`}
                >
                  {addScheduleError || 'Materi bisa berisi teks, gambar, atau keduanya.'}
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-9 w-full items-center justify-center rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream transition hover:bg-lilac-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac-400 disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint sm:w-auto"
                >
                  {submitting ? 'Menyimpan...' : 'Tambah materi'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {startingMaterial && (
        <ActualStartDialog
          open
          kind="material"
          title="Mulai mengerjakan materi ini?"
          description={`Pastikan kamu yakin mulai mengerjakan "${
            startingMaterial.material.judul || 'materi tanpa judul'
          }" sekarang. Waktu mulai aktual akan dicatat dan tidak dapat diubah.`}
          schedule={getMaterialSchedule(startingMaterial.material, taskEntry)}
          startedAt={startingMaterial.startedAt}
          confirmLabel="Mulai mengerjakan"
          onConfirm={handleStartConfirm}
          onCancel={() => setStartingMaterial(null)}
        />
      )}

      {completingMaterial && (
        <CompletionDialog
          open
          kind="material"
          title="Tandai materi ini selesai?"
          description={`Pastikan materi "${
            completingMaterial.judul || 'tanpa judul'
          }" benar-benar sudah selesai. Waktu selesai akan dicatat di arsip materi ini.`}
          schedule={getMaterialSchedule(completingMaterial, taskEntry)}
          completedAt={new Date().toISOString()}
          confirmLabel="Selesaikan materi"
          validateSchedule={(candidate, { scheduleChanged } = {}) =>
            scheduleChanged ? getMaterialStartValidationError(candidate, taskEntry) : ''
          }
          onConfirm={handleCompleteConfirm}
          onCancel={() => setCompletingMaterial(null)}
        />
      )}

      <AlertDialog
        open={Boolean(scheduleAlert)}
        title="Jadwal materi tidak valid"
        description={scheduleAlert}
        onClose={() => setScheduleAlert('')}
      />

      <AlertDialog
        open={Boolean(startAlert)}
        title="Belum waktunya mulai"
        description={startAlert}
        onClose={() => setStartAlert('')}
      />

      <ConfirmDialog
        open={Boolean(conflict)}
        title="Perpanjang tenggat tugas?"
        description={
          conflict
            ? `Jadwal selesai materi "${conflict.label}" melewati tenggat tugas saat ini. Perpanjang tenggat tugas menjadi ${formatScheduleRange(conflict.proposed)} agar materi ini bisa disimpan?`
            : ''
        }
        confirmLabel="Perpanjang & lanjutkan"
        onConfirm={handleConflictConfirm}
        onCancel={() => setConflict(null)}
      />

      <ConfirmDialog
        open={Boolean(reopenTarget)}
        title="Buka kembali materi ini?"
        description={
          reopenTarget
            ? `Materi "${reopenTarget.judul || 'tanpa judul'}" akan ditandai belum selesai, waktu mulai dan waktu selesainya dihapus.`
            : ''
        }
        confirmLabel="Buka kembali"
        onConfirm={handleReopenConfirm}
        onCancel={() => setReopenTarget(null)}
      />
    </div>
  );
}