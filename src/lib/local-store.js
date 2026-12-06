const SCHEDULE_PREFIX = 'kiroku:schedule:';
const PROFILE_PREFIX = 'kiroku:profile:';

export function getUserStoreKey(user) {
  return String(user?.id ?? user?.email ?? 'guest');
}

export function readSchedule(user) {
  if (typeof window === 'undefined' || !user) return {};

  try {
    const raw = window.localStorage.getItem(`${SCHEDULE_PREFIX}${getUserStoreKey(user)}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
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
