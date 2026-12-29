import { dateKey, normalizeScheduleEntry } from './calendar';

const SCHEDULE_PREFIX = 'kiroku:schedule:';
const PROFILE_PREFIX = 'kiroku:profile:';
const OVERDUE_PREFIX = 'kiroku:overdue:';
const DEFERRED_PREFIX = 'kiroku:deferred:';
const COMPLETED_PREFIX = 'kiroku:completed:';
const STARTED_PREFIX = 'kiroku:started:';

export function getUserStoreKey(user) {
  return String(user?.id ?? user?.email ?? 'guest');
}

function normalizeScheduleMap(schedule) {
  if (!schedule || typeof schedule !== 'object' || Array.isArray(schedule)) return {};

  const next = {};

  for (const [todoId, value] of Object.entries(schedule)) {
    const entry = normalizeScheduleEntry(value);
    if (entry) next[todoId] = entry;
  }

  return next;
}

export function readSchedule(user) {
  if (typeof window === 'undefined' || !user) return {};

  try {
    const raw = window.localStorage.getItem(`${SCHEDULE_PREFIX}${getUserStoreKey(user)}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return normalizeScheduleMap(parsed);
  } catch {
    return {};
  }
}

export function persistSchedule(user, schedule) {
  if (typeof window === 'undefined' || !user) return;

  try {
    window.localStorage.setItem(
      `${SCHEDULE_PREFIX}${getUserStoreKey(user)}`,
      JSON.stringify(schedule || {})
    );
  } catch {
    return;
  }
}

function normalizeTimestampMap(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  const next = {};

  for (const [todoId, timestamp] of Object.entries(value)) {
    if (typeof timestamp !== 'string' || !timestamp) continue;
    if (Number.isNaN(new Date(timestamp).getTime())) continue;
    next[String(todoId)] = timestamp;
  }

  return next;
}

export function readTodoCompletions(user) {
  if (typeof window === 'undefined' || !user) return {};

  try {
    const raw = window.localStorage.getItem(`${COMPLETED_PREFIX}${getUserStoreKey(user)}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return normalizeTimestampMap(parsed);
  } catch {
    return {};
  }
}

export function persistTodoCompletions(user, completions) {
  if (typeof window === 'undefined' || !user) return;

  try {
    const key = `${COMPLETED_PREFIX}${getUserStoreKey(user)}`;
    const normalized = normalizeTimestampMap(completions);

    if (Object.keys(normalized).length > 0) {
      window.localStorage.setItem(key, JSON.stringify(normalized));
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    return;
  }
}

export function readTodoStarts(user) {
  if (typeof window === 'undefined' || !user) return {};

  try {
    const raw = window.localStorage.getItem(`${STARTED_PREFIX}${getUserStoreKey(user)}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return normalizeTimestampMap(parsed);
  } catch {
    return {};
  }
}

export function persistTodoStarts(user, starts) {
  if (typeof window === 'undefined' || !user) return;

  try {
    const key = `${STARTED_PREFIX}${getUserStoreKey(user)}`;
    const normalized = normalizeTimestampMap(starts);

    if (Object.keys(normalized).length > 0) {
      window.localStorage.setItem(key, JSON.stringify(normalized));
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    return;
  }
}

export function readProfileName(user) {
  if (typeof window === 'undefined' || !user) return '';

  try {
    return window.localStorage.getItem(`${PROFILE_PREFIX}${getUserStoreKey(user)}`) || '';
  } catch {
    return '';
  }
}

export function persistProfileName(user, name) {
  if (typeof window === 'undefined' || !user) return;

  try {
    const key = `${PROFILE_PREFIX}${getUserStoreKey(user)}`;

    if (name) {
      window.localStorage.setItem(key, name);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    return;
  }
}

function normalizeDeferredStatuses(statuses) {
  if (!statuses || typeof statuses !== 'object' || Array.isArray(statuses)) return {};

  const next = {};

  for (const [todoId, value] of Object.entries(statuses)) {
    if (value === true) next[String(todoId)] = true;
  }

  return next;
}

export function readDeferredStatuses(user) {
  if (typeof window === 'undefined' || !user) return {};

  try {
    const raw = window.localStorage.getItem(`${DEFERRED_PREFIX}${getUserStoreKey(user)}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return normalizeDeferredStatuses(parsed);
  } catch {
    return {};
  }
}

export function persistDeferredStatuses(user, statuses) {
  if (typeof window === 'undefined' || !user) return;

  try {
    const key = `${DEFERRED_PREFIX}${getUserStoreKey(user)}`;
    const normalized = normalizeDeferredStatuses(statuses);

    if (Object.keys(normalized).length > 0) {
      window.localStorage.setItem(key, JSON.stringify(normalized));
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    return;
  }
}

export function readOverdueAcks(user) {
  if (typeof window === 'undefined' || !user) return {};

  try {
    const raw = window.localStorage.getItem(`${OVERDUE_PREFIX}${getUserStoreKey(user)}`);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const acks = {};

    for (const [signature, day] of Object.entries(parsed)) {
      if (typeof signature === 'string' && typeof day === 'string') {
        acks[signature] = day;
      }
    }

    return acks;
  } catch {
    return {};
  }
}

export function clearLocalUserData(user) {
  if (typeof window === 'undefined' || !user) return;

  const key = getUserStoreKey(user);

  try {
    window.localStorage.removeItem(`${SCHEDULE_PREFIX}${key}`);
    window.localStorage.removeItem(`${PROFILE_PREFIX}${key}`);
    window.localStorage.removeItem(`${OVERDUE_PREFIX}${key}`);
    window.localStorage.removeItem(`${DEFERRED_PREFIX}${key}`);
    window.localStorage.removeItem(`${COMPLETED_PREFIX}${key}`);
    window.localStorage.removeItem(`${STARTED_PREFIX}${key}`);
  } catch {
    return;
  }
}

export function persistOverdueAcks(user, acks) {
  if (typeof window === 'undefined' || !user) return;

  try {
    const cutoff = dateKey(new Date(Date.now() - 30 * 86400000));
    const cleaned = {};

    for (const [signature, day] of Object.entries(acks || {})) {
      if (typeof signature === 'string' && typeof day === 'string' && day >= cutoff) {
        cleaned[signature] = day;
      }
    }

    window.localStorage.setItem(
      `${OVERDUE_PREFIX}${getUserStoreKey(user)}`,
      JSON.stringify(cleaned)
    );
  } catch {
    return;
  }
}
