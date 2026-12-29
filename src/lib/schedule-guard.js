import {
  formatFullDate,
  formatScheduleRange,
  formatTimeLabel,
  getScheduleStartAt,
  isMaterialScheduleCustom,
  isScheduleWithin,
  mergeScheduleEntries,
  normalizeScheduleEntry,
} from './calendar';
import { listMaterials } from './task-library';
import { TODO_STATUS, getMaterialStatus } from './todo-status';

export function getMaterialStartValidationError(materialSchedule, taskEntry) {
  const materialEntry = normalizeScheduleEntry(materialSchedule);
  const parentEntry = normalizeScheduleEntry(taskEntry);

  if (!materialEntry || !parentEntry) return '';

  const materialStart = getScheduleStartAt(materialEntry);
  const taskStart = getScheduleStartAt(parentEntry);

  if (!materialStart || !taskStart || materialStart.getTime() >= taskStart.getTime()) {
    return '';
  }

  return `Tanggal/jam mulai materi tidak boleh sebelum tanggal/jam mulai tugas (${formatScheduleRange(parentEntry)}).`;
}

export function getMaterialActualStartValidationError(schedule, now = new Date()) {
  const entry = normalizeScheduleEntry(schedule);
  if (!entry) return '';

  const start = getScheduleStartAt(entry);
  const current = now instanceof Date ? now : new Date(now);

  if (!start || Number.isNaN(current.getTime()) || current.getTime() >= start.getTime()) {
    return '';
  }

  const startClock = formatTimeLabel(entry.startTime);
  const startLabel = `${formatFullDate(entry.startDate)}${
    startClock ? ` · ${startClock}` : ''
  }`;

  return `Materi belum bisa dikerjakan sebelum jadwal mulai (${startLabel}).`;
}

export function getMaterialScheduleConflict(materialSchedule, taskEntry) {
  const materialEntry = normalizeScheduleEntry(materialSchedule);
  const parentEntry = normalizeScheduleEntry(taskEntry);

  if (!materialEntry) return null;

  if (!parentEntry) {
    return { mode: 'auto', proposed: materialEntry };
  }

  const startError = getMaterialStartValidationError(materialEntry, parentEntry);

  if (startError) {
    return { mode: 'invalid', message: startError };
  }

  if (isScheduleWithin(materialEntry, parentEntry)) return null;

  return {
    mode: 'prompt',
    proposed: mergeScheduleEntries(parentEntry, materialEntry),
  };
}

export async function findTaskScheduleConflict(todoId, candidateSchedule) {
  let materials;

  try {
    materials = await listMaterials(todoId);
  } catch {
    return 'Gagal memeriksa jadwal materi. Coba lagi.';
  }

  const customMaterials = materials.filter((material) =>
    isMaterialScheduleCustom(material)
  );
  const candidate = normalizeScheduleEntry(candidateSchedule);

  if (!candidate) {
    if (customMaterials.length > 0) {
      return 'Jadwal tugas tidak bisa dihapus karena ada materi dengan jadwal sendiri.';
    }

    return '';
  }

  const outside = customMaterials.filter(
    (material) => !isScheduleWithin(material.schedule, candidate)
  );

  if (!outside.length) return '';

  const first = outside[0];
  const name = first.judul ? `"${first.judul}"` : 'tanpa judul';
  const extra = outside.length > 1 ? ` dan ${outside.length - 1} materi lain` : '';

  return `Jadwal tugas lebih sempit dari materi ${name}${extra}. Perpanjang jadwal tugas atau ubah jadwal materi dulu.`;
}

export function getAggregateTaskStatus(materials) {
  if (!materials?.length) return null;

  const statuses = materials.map((material) => getMaterialStatus(material));

  if (statuses.every((status) => status === TODO_STATUS.BELUM)) {
    return TODO_STATUS.BELUM;
  }

  if (statuses.some((status) => status === TODO_STATUS.SEDANG)) {
    return TODO_STATUS.SEDANG;
  }

  if (statuses.some((status) => status === TODO_STATUS.DITUNDA)) {
    return TODO_STATUS.DITUNDA;
  }

  return TODO_STATUS.SEDANG;
}
