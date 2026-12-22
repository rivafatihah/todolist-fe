'use client';

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

const STORAGE_KEY = 'kiroku:theme';
const OPTIONS = ['light', 'dark', 'system'];
const MEDIA_QUERY = '(prefers-color-scheme: dark)';

const preferenceListeners = new Set();
const mediaListeners = new Set();

const ThemeContext = createContext({
  theme: 'system',
  resolvedTheme: 'light',
  setTheme: () => {},
});

function getStoredTheme() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return OPTIONS.includes(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function getSystemTheme() {
  return window.matchMedia(MEDIA_QUERY).matches ? 'dark' : 'light';
}

function subscribePreference(callback) {
  preferenceListeners.add(callback);

  const onStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) callback();
  };

  window.addEventListener('storage', onStorage);
  return () => {
    preferenceListeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

function subscribeSystemTheme(callback) {
  mediaListeners.add(callback);
  const media = window.matchMedia(MEDIA_QUERY);
  media.addEventListener('change', callback);
  return () => {
    mediaListeners.delete(callback);
    media.removeEventListener('change', callback);
  };
}

function applyTheme(resolved) {
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#15121b' : '#faf8f3');
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribePreference, getStoredTheme, () => 'system');
  const systemTheme = useSyncExternalStore(subscribeSystemTheme, getSystemTheme, () => 'light');
  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  useLayoutEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((nextTheme) => {
    if (!OPTIONS.includes(nextTheme)) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Storage can be unavailable in private browsing; the choice still applies for this tab.
    }
    preferenceListeners.forEach((listener) => listener());
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
