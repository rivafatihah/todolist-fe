'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, isAuthError } from '@/lib/api';
import { clearSession, useSession } from '@/lib/session';
import {
  persistProfileName,
  persistSchedule,
  readProfileName,
  readSchedule,
} from '@/lib/local-store';
import { getTodoDateKey, isPastDateKey, todayKey } from '@/lib/calendar';

const DashboardContext = createContext(null);

const emptyStats = {
  active: [],
  done: [],
  total: 0,
  activeCount: 0,
  doneCount: 0,
  progress: 0,
  scheduledToday: [],
  overdue: [],
};

const loadingActions = {
  createTodo: async () => null,
  updateTodo: async () => false,
  toggleTodo: async () => {},
  deleteTodo: async () => false,
  saveDisplayName: () => {},
  clearError: () => {},
  notify: () => {},
  logout: () => {},
};

export default function DashboardProvider({ children }) {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (session === null) router.replace('/login');
  }, [session, router]);

  if (session === undefined || !session) {
    return (
      <DashboardContext.Provider
        value={{
          session,
          token: '',
          user: null,
          todos: [],
          schedule: {},
          profileName: '',
          displayName: '',
          firstName: '',
          initial: 'K',
          loading: true,
          error: '',
          pendingIds: [],
          toast: null,
          stats: emptyStats,
          ...loadingActions,
        }}
      >
        {children}
      </DashboardContext.Provider>
    );
  }

  return (
    <AuthenticatedDashboardProvider
      key={session.user?.id ?? session.token}
      session={session}
    >
      {children}
    </AuthenticatedDashboardProvider>
  );
}

function AuthenticatedDashboardProvider({ session, children }) {
  const router = useRouter();
  const token = session?.token ?? '';
  const user = session?.user ?? null;

  const [todos, setTodos] = useState([]);
  const [schedule, setSchedule] = useState(() => readSchedule(user));
  const [profileName, setProfileName] = useState(() => readProfileName(user));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingIds, setPendingIds] = useState([]);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const handleAuthError = useCallback(
    (err) => {
      if (!isAuthError(err)) return false;

      clearSession();
      router.replace('/login');
      return true;
    },
    [router]
  );

  const fetchTodos = useCallback(
    async (signal) => {
      if (!token) return [];

      const res = await apiRequest('/api/todos', { token, signal });
      return Array.isArray(res?.data) ? res.data : [];
    },
    [token]
  );

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const data = await fetchTodos(controller.signal);

        if (!controller.signal.aborted) {
          setTodos(data);
          setError('');
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        if (!handleAuthError(err)) {
          setError(err.message || 'Gagal memuat daftar tugas.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [fetchTodos, handleAuthError]);

  useEffect(() => {
    if (!toast) return undefined;

    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);

    return () => window.clearTimeout(toastTimer.current);
  }, [toast]);

  function notify(message, tone = 'success') {
    setToast({ id: Date.now(), message, tone });
  }

  function clearError() {
    setError('');
  }

  function markPending(id, isPending) {
    setPendingIds((prev) => {
      if (isPending) {
        return prev.includes(id) ? prev : [...prev, id];
      }

      return prev.filter((item) => item !== id);
    });
  }

  function setScheduleEntry(id, key) {
    setSchedule((prev) => {
      const next = { ...prev };

      if (key) {
        next[id] = key;
      } else {
        delete next[id];
      }

      persistSchedule(user, next);
      return next;
    });
  }

  function removeScheduleEntry(id) {
    setSchedule((prev) => {
      if (!(id in prev)) return prev;

      const next = { ...prev };
      delete next[id];
      persistSchedule(user, next);
      return next;
    });
  }

  async function createTodo({ judul, deskripsi = '', date = '' }) {
    const title = judul.trim();
    if (!title) return null;

    setError('');

    try {
      const res = await apiRequest('/api/todos', {
        method: 'POST',
        token,
        body: {
          judul: title,
          deskripsi: deskripsi.trim() || undefined,
        },
      });

      let created = res?.data;

      if (created) {
        setTodos((prev) => [created, ...prev]);
      } else {
        const data = await fetchTodos();
        setTodos(data);
        created = data[0] || null;
      }

      if (created?.id && date) {
        setScheduleEntry(created.id, date);
      }

      notify(date ? 'Tugas ditambahkan ke kalender.' : 'Tugas ditambahkan.');
      return created;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menambah tugas.';
        setError(message);
        notify(message, 'error');
      }

      return null;
    }
  }

  async function updateTodo(id, { judul, deskripsi, date } = {}) {
    if (pendingIds.includes(id)) return false;

    const payload = {};

    if (judul !== undefined) {
      const title = judul.trim();
      if (!title) return false;
      payload.judul = title;
    }

    if (deskripsi !== undefined) {
      payload.deskripsi = deskripsi.trim();
    }

    setError('');
    markPending(id, true);

    try {
      if (Object.keys(payload).length > 0) {
        const res = await apiRequest(`/api/todos/${id}`, {
          method: 'PUT',
          token,
          body: payload,
        });

        setTodos((prev) =>
          prev.map((item) =>
            item.id === id
              ? res?.data || { ...item, ...payload }
              : item
          )
        );
      }

      if (date !== undefined) {
        setScheduleEntry(id, date);
      }

      notify('Perubahan disimpan.');
      return true;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menyimpan perubahan.';
        setError(message);
        notify(message, 'error');
      }

      return false;
    } finally {
      markPending(id, false);
    }
  }

  async function toggleTodo(todo) {
    if (pendingIds.includes(todo.id)) return;

    setError('');
    markPending(todo.id, true);

    try {
      const res = await apiRequest(`/api/todos/${todo.id}`, {
        method: 'PUT',
        token,
        body: { is_done: !Boolean(todo.is_done) },
      });

      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id
            ? res?.data || { ...item, is_done: Boolean(item.is_done) ? 0 : 1 }
            : item
        )
      );
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal memperbarui status tugas.';
        setError(message);
        notify(message, 'error');
      }
    } finally {
      markPending(todo.id, false);
    }
  }

  async function deleteTodo(todo) {
    if (pendingIds.includes(todo.id)) return false;

    setError('');
    markPending(todo.id, true);

    try {
      await apiRequest(`/api/todos/${todo.id}`, {
        method: 'DELETE',
        token,
      });

      setTodos((prev) => prev.filter((item) => item.id !== todo.id));
      removeScheduleEntry(todo.id);
      notify('Tugas dihapus.');
      return true;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menghapus tugas.';
        setError(message);
        notify(message, 'error');
      }

      return false;
    } finally {
      markPending(todo.id, false);
    }
  }

  function saveDisplayName(name) {
    const trimmed = name.trim();
    setProfileName(trimmed);
    persistProfileName(user, trimmed);
    notify(trimmed ? 'Nama tampilan disimpan di perangkat ini.' : 'Nama tampilan lokal dihapus.');
  }

  function logout() {
    clearSession();
    router.replace('/login');
  }

  const stats = useMemo(() => {
    const active = todos.filter((todo) => !Boolean(todo.is_done));
    const done = todos.filter((todo) => Boolean(todo.is_done));
    const total = todos.length;
    const today = todayKey();
    const scheduledToday = todos.filter((todo) => schedule?.[todo.id] === today);
    const overdue = active.filter(
      (todo) => Boolean(schedule?.[todo.id]) && isPastDateKey(schedule[todo.id])
    );

    return {
      active,
      done,
      total,
      activeCount: active.length,
      doneCount: done.length,
      progress: total > 0 ? Math.round((done.length / total) * 100) : 0,
      scheduledToday,
      overdue,
    };
  }, [todos, schedule]);

  const effectiveName = profileName.trim() || user?.nama?.trim() || 'kamu';
  const firstName = effectiveName.split(/\s+/)[0] || 'kamu';
  const initial = effectiveName.charAt(0).toUpperCase() || 'K';

  const value = {
    session,
    token,
    user,
    todos,
    schedule,
    profileName,
    displayName: effectiveName,
    firstName,
    initial,
    loading,
    error,
    pendingIds,
    toast,
    stats,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    saveDisplayName,
    clearError,
    notify,
    logout,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const context = useContext(DashboardContext);

  if (!context) {
    throw new Error('useDashboard must be used inside DashboardProvider.');
  }

  return context;
}
