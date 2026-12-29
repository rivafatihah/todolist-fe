import { TODO_STATUS, getMaterialStatus, getTodoStatus } from './todo-status';

export const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const monthFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
});

const fullDateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
});

const longDayFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_RANGE_DAYS = 366;

export function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key) {
  if (!key || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;

  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function isValidTime(value) {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

export function normalizeScheduleEntry(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    if (!parseDateKey(value)) return null;

    return {
      startDate: value,
      startTime: '',
      endDate: value,
      endTime: '',
    };
  }

  if (typeof value !== 'object' || Array.isArray(value)) return null;

  const startDate = parseDateKey(value.startDate) ? value.startDate : '';
  if (!startDate) return null;

  let endDate = parseDateKey(value.endDate) ? value.endDate : startDate;
  if (endDate < startDate) endDate = startDate;

  const startTime = isValidTime(value.startTime) ? value.startTime : '';
  let endTime = isValidTime(value.endTime) ? value.endTime : '';

  if (endDate === startDate && startTime && endTime && endTime <= startTime) {
    endTime = '';
  }

  return { startDate, startTime, endDate, endTime };
}

function scheduleStartKey(entry) {
  return `${entry.startDate}T${entry.startTime || '00:00'}`;
}

function scheduleEndKey(entry) {
  return `${entry.endDate}T${entry.endTime || '23:59'}`;
}

export function isScheduleWithin(inner, outer) {
  const innerEntry = normalizeScheduleEntry(inner);
  const outerEntry = normalizeScheduleEntry(outer);

  if (!innerEntry || !outerEntry) return false;

  return (
    scheduleStartKey(outerEntry) <= scheduleStartKey(innerEntry) &&
    scheduleEndKey(innerEntry) <= scheduleEndKey(outerEntry)
  );
}

export function mergeScheduleEntries(first, second) {
  const left = normalizeScheduleEntry(first);
  const right = normalizeScheduleEntry(second);

  if (!left) return right;
  if (!right) return left;

  const startSource =
    scheduleStartKey(left) <= scheduleStartKey(right) ? left : right;
  const endSource =
    scheduleEndKey(left) >= scheduleEndKey(right) ? left : right;

  return normalizeScheduleEntry({
    startDate: startSource.startDate,
    startTime: startSource.startTime,
    endDate: endSource.endDate,
    endTime: endSource.endTime,
  });
}

export function getScheduleStartAt(entry) {
  const normalized = normalizeScheduleEntry(entry);
  const date = parseDateKey(normalized?.startDate);
  if (!date) return null;

  if (normalized.startTime) {
    const [hours, minutes] = normalized.startTime.split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return date;
}

export function getScheduleEndAt(entry) {
  const normalized = normalizeScheduleEntry(entry);
  const date = parseDateKey(normalized?.endDate);
  if (!date) return null;

  if (normalized.endTime) {
    const [hours, minutes] = normalized.endTime.split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);
  } else {
    date.setHours(23, 59, 59, 999);
  }

  return date;
}

export function getMaterialSchedule(material, taskEntry) {
  return (
    normalizeScheduleEntry(material?.schedule) ||
    normalizeScheduleEntry(taskEntry)
  );
}

export function isMaterialScheduleCustom(material) {
  return Boolean(normalizeScheduleEntry(material?.schedule));
}

export function isMaterialOverdue(material, taskEntry, now = new Date()) {
  if (!material || getMaterialStatus(material) === TODO_STATUS.SELESAI) return false;

  const entry = getMaterialSchedule(material, taskEntry);
  if (!entry) return false;

  const end = getScheduleEndAt(entry);
  return Boolean(end) && end.getTime() < now.getTime();
}

export function formatScheduleRange(entry) {
  const normalized = normalizeScheduleEntry(entry);
  if (!normalized) return 'Tanpa jadwal';

  const startClock = formatTimeLabel(normalized.startTime);
  const endClock = formatTimeLabel(normalized.endTime);

  if (normalized.startDate === normalized.endDate) {
    const range =
      startClock && endClock
        ? `${startClock} – ${endClock}`
        : startClock || endClock;
    return range
      ? `${formatFullDate(normalized.startDate)} · ${range}`
      : formatFullDate(normalized.startDate);
  }

  const startLabel = `${formatFullDate(normalized.startDate)}${
    startClock ? ` · ${startClock}` : ''
  }`;
  const endLabel = `${formatFullDate(normalized.endDate)}${
    endClock ? ` · ${endClock}` : ''
  }`;

  return `${startLabel} – ${endLabel}`;
}

export function getLocalDateTimeParts(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return { date: '', time: '' };

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return { date: dateKey(date), time: `${hours}:${minutes}` };
}

export function combineDateAndTimeToIso(dateValue, timeValue) {
  const date = parseDateKey(dateValue);
  if (!date || !isValidTime(timeValue)) return null;

  const [hours, minutes] = timeValue.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function getTodoCompletedAt(todo, completions) {
  if (!todo) return '';
  const local = completions?.[String(todo.id)];
  if (typeof local === 'string' && local) return local;
  if (typeof todo.completed_at === 'string' && todo.completed_at) return todo.completed_at;
  return '';
}

export function getTodoStartedAt(todo, starts) {
  if (!todo) return '';
  const local = starts?.[String(todo.id)];
  if (typeof local === 'string' && local) return local;
  if (typeof todo.started_at === 'string' && todo.started_at) return todo.started_at;
  return '';
}

export function getTodoCompletedDateKey(todo, completions) {
  const completedAt = getTodoCompletedAt(todo, completions);
  if (!completedAt) return '';

  const parsed = new Date(completedAt);
  return Number.isNaN(parsed.getTime()) ? '' : dateKey(parsed);
}

const completionDateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatCompletionDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return completionDateTimeFormatter.format(date);
}

export function formatCompletionTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return formatTimeLabel(`${hours}:${minutes}`);
}

export function getScheduleValidationMessage({
  startDate,
  startTime,
  endDate,
  endTime,
  requireFuture = false,
} = {}) {
  if (!startDate) return '';

  if (requireFuture && isPastDateKey(startDate)) {
    return 'Tanggal mulai tidak boleh sebelum hari ini.';
  }

  const resolvedEndDate = endDate || startDate;

  if (resolvedEndDate < startDate) {
    return 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
  }

  if (
    resolvedEndDate === startDate &&
    startTime &&
    endTime &&
    endTime <= startTime
  ) {
    return 'Jam selesai harus setelah jam mulai.';
  }

  return '';
}

export function getTodoSchedule(todo, schedule) {
  return normalizeScheduleEntry(schedule?.[todo?.id]);
}

export function getTodoStartKey(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);
  return entry?.startDate || getCreatedDateKey(todo);
}

export function getTodoEndKey(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);
  return entry?.endDate || getTodoStartKey(todo, schedule);
}

export function getTodoDateKey(todo, schedule) {
  return getTodoStartKey(todo, schedule);
}

export function isTodoOnDate(todo, schedule, key) {
  if (!key) return false;

  const entry = getTodoSchedule(todo, schedule);
  if (!entry) return getCreatedDateKey(todo) === key;

  return entry.startDate <= key && key <= entry.endDate;
}

export function getTodoDateKeys(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);

  if (!entry) {
    const key = getCreatedDateKey(todo);
    return key ? [key] : [];
  }

  const start = parseDateKey(entry.startDate);
  const end = parseDateKey(entry.endDate);
  if (!start || !end) return [];

  const keys = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());

  while (cursor <= end && keys.length < MAX_RANGE_DAYS) {
    keys.push(dateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return keys;
}

export function getTodoStartAt(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);
  const date = parseDateKey(entry?.startDate || getCreatedDateKey(todo));
  if (!date) return null;

  if (entry?.startTime) {
    const [hours, minutes] = entry.startTime.split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return date;
}

export function getTodoEndAt(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);
  const date = parseDateKey(entry?.endDate || getCreatedDateKey(todo));
  if (!date) return null;

  if (entry?.endTime) {
    const [hours, minutes] = entry.endTime.split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);
  } else {
    date.setHours(23, 59, 59, 999);
  }

  return date;
}

export function isTodoOverdue(todo, schedule, now = new Date()) {
  if (!todo || getTodoStatus(todo) === TODO_STATUS.SELESAI) return false;
  if (!getTodoSchedule(todo, schedule)) return false;

  const end = getTodoEndAt(todo, schedule);
  return Boolean(end) && end.getTime() < now.getTime();
}

export function isTodoSchedulePastEnd(todo, schedule, now = new Date()) {
  if (!todo || !getTodoSchedule(todo, schedule)) return false;

  const end = getTodoEndAt(todo, schedule);
  return Boolean(end) && end.getTime() < now.getTime();
}

export function getScheduleSignature(todo, schedule) {
  const entry = getTodoSchedule(todo, schedule);
  if (!entry) return '';
  return `${todo.id}:${entry.endDate}:${entry.endTime || 'end'}`;
}

export function formatTimeLabel(value) {
  return isValidTime(value) ? value.replace(':', '.') : '';
}

export function todayKey() {
  return dateKey(new Date());
}

export function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getMonthMatrix(cursor) {
  const first = startOfMonth(cursor);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    return {
      date,
      key: dateKey(date),
      inMonth: date.getMonth() === first.getMonth(),
    };
  });
}

export function formatMonthYear(date) {
  return monthFormatter.format(date);
}

export function formatFullDate(key) {
  const date = parseDateKey(key);
  return date ? fullDateFormatter.format(date) : '';
}

export function formatLongDay(date) {
  return longDayFormatter.format(date);
}

export function formatShortDate(key) {
  const date = parseDateKey(key);
  return date ? shortDateFormatter.format(date) : '';
}

export function formatRelativeDate(key) {
  if (!key) return '';

  const today = todayKey();
  if (key === today) return 'Hari ini';

  const todayDate = parseDateKey(today);
  const target = parseDateKey(key);
  if (!todayDate || !target) return '';

  const diff = Math.round((target.getTime() - todayDate.getTime()) / 86400000);
  if (diff === 1) return 'Besok';
  if (diff === -1) return 'Kemarin';
  return formatShortDate(key);
}

export function formatScheduleMoment(key, time) {
  const label = formatRelativeDate(key);
  const clock = formatTimeLabel(time);
  return clock ? `${label} · ${clock}` : label;
}

export function isPastDateKey(key) {
  return Boolean(key) && key < todayKey();
}

export function isTodayKey(key) {
  return key === todayKey();
}

export function getCreatedDateKey(todo) {
  if (!todo?.created_at) return null;

  const parsed = new Date(todo.created_at);
  if (!Number.isNaN(parsed.getTime())) return dateKey(parsed);

  const raw = String(todo.created_at).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}

export function getLastNDays(count) {
  const today = new Date();

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (count - 1 - index));
    return {
      date,
      key: dateKey(date),
      label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date),
      day: date.getDate(),
    };
  });
}

export function countTodosByDate(todos, schedule) {
  return todos.reduce((counts, todo) => {
    const next = { ...counts };

    for (const key of getTodoDateKeys(todo, schedule)) {
      next[key] = (next[key] || 0) + 1;
    }

    return next;
  }, {});
}

function sortValue(todo, schedule) {
  const start = getTodoStartAt(todo, schedule);
  return start ? start.getTime() : Number.POSITIVE_INFINITY;
}

export function sortTodosByDate(todos, schedule) {
  return [...todos].sort((left, right) => sortValue(left, schedule) - sortValue(right, schedule));
}
