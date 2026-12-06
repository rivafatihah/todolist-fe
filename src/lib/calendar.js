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

export function getTodoDateKey(todo, schedule) {
  return schedule?.[todo?.id] || getCreatedDateKey(todo);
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
    const key = getTodoDateKey(todo, schedule);
    if (!key) return counts;
    return { ...counts, [key]: (counts[key] || 0) + 1 };
  }, {});
}

export function sortTodosByDate(todos, schedule) {
  return [...todos].sort((left, right) => {
    const leftKey = getTodoDateKey(left, schedule) || '9999-99-99';
    const rightKey = getTodoDateKey(right, schedule) || '9999-99-99';
    return leftKey.localeCompare(rightKey);
  });
}
