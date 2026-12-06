'use client';

import { useSyncExternalStore } from 'react';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

const listeners = new Set();

let cachedRaw = null;
let cachedSession = null;

function readSession() {
  if (typeof window === 'undefined') return null;

  const token = window.localStorage.getItem(TOKEN_KEY);
  const userRaw = window.localStorage.getItem(USER_KEY);
  const raw = `${token ?? ''}|${userRaw ?? ''}`;

  if (raw === cachedRaw) return cachedSession;

  cachedRaw = raw;

  if (!token) {
    cachedSession = null;
    return cachedSession;
  }

  let user = null;
  if (userRaw) {
    try {
      user = JSON.parse(userRaw);
    } catch {
      user = null;
    }
  }

  cachedSession = { token, user };
  return cachedSession;
}

function notify() {
  for (const listener of listeners) listener();
}

function handleStorageChange(event) {
  if (event.key && event.key !== TOKEN_KEY && event.key !== USER_KEY) return;
  notify();
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener('storage', handleStorageChange);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener('storage', handleStorageChange);
    }
  };
}

function getSnapshot() {
  return readSession();
}

function getServerSnapshot() {
  return undefined;
}

export function useSession() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getSessionSnapshot() {
  return readSession();
}

export function saveSession({ token, user }) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(TOKEN_KEY, token);

  if (user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(USER_KEY);
  }

  notify();
}

export function clearSession() {
  if (typeof window === 'undefined') return;

  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  notify();
}
