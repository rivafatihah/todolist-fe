'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, isAuthError } from '@/lib/api';
import { clearSession, useSession } from '@/lib/session';
import {
  persistDeferredStatuses,
  persistProfileName,
  persistSchedule,
  persistTodoCompletions,
  persistTodoStarts,
  readDeferredStatuses,
  readProfileName,
  readSchedule,
  readTodoCompletions,
  readTodoStarts,
} from '@/lib/local-store';
import {
  isTodoOnDate,
  isTodoOverdue,
  normalizeScheduleEntry,
  todayKey,
} from '@/lib/calendar';
import { listMaterials, pruneUserLibrary, removeTodoLibrary } from '@/lib/task-library';
import { TODO_STATUS, getMaterialStatus, getTodoStatus } from '@/lib/todo-status';

const DashboardContext = createContext(null);

const TOAST_DURATION_MS = 3600;
const UNDO_WINDOW_MS = 6000;
const DELETE_COMMIT_MS = 6500;
const VALID_STATUSES = [
  TODO_STATUS.BELUM,
  TODO_STATUS.SEDANG,
  TODO_STATUS.DITUNDA,
  TODO_STATUS.SELESAI,
];

const emptyStats = {
  active: [],
  notStarted: [],
  inProgress: [],
  deferred: [],
  done: [],
  total: 0,
  activeCount: 0,
  notStartedCount: 0,
  inProgressCount: 0,
  deferredCount: 0,
  doneCount: 0,
  progress: 0,
  scheduledToday: [],
  overdue: [],
};

const loadingActions = {
  completions: {},
  starts: {},
  createTodo: async () => null,
  updateTodo: async () => false,
  toggleTodo: async () => {},
  completeTodo: async () => false,
  syncTaskStatus: async () => false,
  setTodoStatus: async () => false,
  deleteTodo: async () => false,
  saveDisplayName: () => {},
  clearError: () => {},
  notify: () => {},
  runToastAction: () => {},
  logout: () => {},
};

function normalizeDateField(value) {
  if (!value) return null;
  const trimmed = String(value).trim().slice(0, 10);
  return trimmed || null;
}

function normalizeTimeField(value) {
  if (!value) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  return trimmed.length >= 5 ? trimmed.slice(0, 8) : trimmed;
}

function applyDeferredStatus(todo, deferredStatuses) {
  if (!todo || !deferredStatuses[String(todo.id)]) return todo;

  return {
    ...todo,
    status: TODO_STATUS.DITUNDA,
    is_done: 0,
  };
}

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
  const [completions, setCompletions] = useState(() => readTodoCompletions(user));
  const [starts, setStarts] = useState(() => readTodoStarts(user));
  const [profileName, setProfileName] = useState(() => readProfileName(user));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingIds, setPendingIds] = useState([]);
  const [toast, setToast] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const toastTimer = useRef(null);
  const toastRef = useRef(null);
  const pendingToastRef = useRef(null);
  const pendingDeletesRef = useRef(new Map());
  const deleteTimerRef = useRef(null);
  const deferredRef = useRef(readDeferredStatuses(user));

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

  const refreshTodos = useCallback(async () => {
    const data = await fetchTodos();
    const activeOverrides = deferredRef.current;
    const nextOverrides = {};

    const merged = data.map((todo) => {
      const id = String(todo.id);
      const serverStatus = getTodoStatus(todo);

      if (serverStatus === TODO_STATUS.SELESAI) {
        return todo;
      }

      if (activeOverrides[id]) {
        nextOverrides[id] = true;
        return applyDeferredStatus(todo, activeOverrides);
      }

      return todo;
    });

    deferredRef.current = nextOverrides;
    persistDeferredStatuses(user, nextOverrides);
    setTodos(merged);
    return merged;
  }, [fetchTodos, user]);

  async function addMateri(todoId, payload) {
    try {
      const created = await createMateri(todoId, payload);
      await refreshTodos();
      notify('Materi ditambahkan.');
      return created;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menambah materi.';
        setError(message);
        notify(message, 'error');
      }
      return null;
    }
  }

  async function startMateri(todoId, materiId, actualStartAt = null) {
    try {
      const updated = await mulaiMateri(todoId, materiId, actualStartAt);
      await refreshTodos();
      notify('Materi dimulai.');
      return updated;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal memulai materi.';
        setError(message);
        notify(message, 'error');
      }
      return null;
    }
  }

  async function finishMateri(todoId, materiId, actualEndAt = null) {
    try {
      const updated = await selesaiMateri(todoId, materiId, actualEndAt);
      await refreshTodos();
      notify('Materi selesai.');
      return updated;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menyelesaikan materi.';
        setError(message);
        notify(message, 'error');
      }
      return null;
    }
  }

  async function removeMateri(todoId, materiId) {
    try {
      await deleteMateri(todoId, materiId);
      await refreshTodos();
      notify('Materi dihapus.');
      return true;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menghapus materi.';
        setError(message);
        notify(message, 'error');
      }
      return false;
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const data = await fetchTodos(controller.signal);

        if (!controller.signal.aborted) {
          const activeOverrides = deferredRef.current;
          const nextOverrides = {};
          const merged = data.map((todo) => {
            const id = String(todo.id);

            if (activeOverrides[id]) {
              nextOverrides[id] = true;
              return applyDeferredStatus(todo, activeOverrides);
            }

            return todo;
          });

          deferredRef.current = nextOverrides;
          persistDeferredStatuses(user, nextOverrides);
          setTodos(merged);
          setError('');
          pruneUserLibrary(user, data.map((item) => item.id)).catch(() => {});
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
  }, [fetchTodos, handleAuthError, user]);

  useEffect(() => {
    if (!toast) return undefined;

    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      const next = pendingToastRef.current;
      pendingToastRef.current = null;
      toastRef.current = next;
      setToast(next);
    }, toast.duration ?? TOAST_DURATION_MS);

    return () => window.clearTimeout(toastTimer.current);
  }, [toast]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 60000);

    window.addEventListener('focus', tick);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(deleteTimerRef.current);
    },
    []
  );

  function showNextToast() {
    const next = pendingToastRef.current;
    pendingToastRef.current = null;
    toastRef.current = next;
    setToast(next);
  }

  function notify(message, tone = 'success', options = {}) {
    const next = {
      id: Date.now(),
      message,
      tone,
      actionLabel: options.actionLabel || '',
      onAction: options.onAction || null,
      duration: options.duration ?? TOAST_DURATION_MS,
    };

    if (!options.force && toastRef.current?.actionLabel) {
      pendingToastRef.current = next;
      return;
    }

    if (options.force) pendingToastRef.current = null;

    toastRef.current = next;
    setToast(next);
  }

  function runToastAction() {
    const action = toastRef.current?.onAction;
    if (!action) return;

    try {
      action();
    } finally {
      showNextToast();
    }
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

  function setScheduleEntry(id, entry) {
    setSchedule((prev) => {
      const next = { ...prev };
      const normalized = normalizeScheduleEntry(entry);

      if (normalized) {
        next[id] = normalized;
      } else {
        delete next[id];
      }

      persistSchedule(user, next);
      return next;
    });
  }

  function setCompletionEntry(id, completedAt) {
    const key = String(id);

    setCompletions((prev) => {
      const next = { ...prev };

      if (completedAt) {
        next[key] = completedAt;
      } else {
        delete next[key];
      }

      persistTodoCompletions(user, next);
      return next;
    });
  }

  function removeCompletionEntries(ids) {
    setCompletions((prev) => {
      const next = { ...prev };
      let changed = false;

      for (const id of ids) {
        const key = String(id);
        if (key in next) {
          delete next[key];
          changed = true;
        }
      }

      if (!changed) return prev;

      persistTodoCompletions(user, next);
      return next;
    });
  }

  function setStartEntry(id, startedAt) {
    const key = String(id);

    setStarts((prev) => {
      const next = { ...prev };

      if (startedAt) {
        next[key] = startedAt;
      } else {
        delete next[key];
      }

      persistTodoStarts(user, next);
      return next;
    });
  }

  function removeStartEntries(ids) {
    setStarts((prev) => {
      const next = { ...prev };
      let changed = false;

      for (const id of ids) {
        const key = String(id);
        if (key in next) {
          delete next[key];
          changed = true;
        }
      }

      if (!changed) return prev;

      persistTodoStarts(user, next);
      return next;
    });
  }

  function setDeferredOverride(id, value) {
    const key = String(id);
    const next = { ...deferredRef.current };

    if (value) {
      next[key] = true;
    } else {
      delete next[key];
    }

    deferredRef.current = next;
    persistDeferredStatuses(user, next);
  }

  function clearDeferredOverrides(ids) {
    const next = { ...deferredRef.current };
    let changed = false;

    for (const id of ids) {
      const key = String(id);
      if (key in next) {
        delete next[key];
        changed = true;
      }
    }

    if (!changed) return;

    deferredRef.current = next;
    persistDeferredStatuses(user, next);
  }

  async function createTodo({
    judul,
    deskripsi = '',
    status = TODO_STATUS.BELUM,
    tanggal_mulai = null,
    tanggal_selesai = null,
    jam_mulai = null,
    jam_selesai = null,
    startDate = '',
    startTime = '',
    endDate = '',
    endTime = '',
    foto = null,
  }) {
    const title = judul.trim();
    if (!title) return null;

    const resolvedStartDate = normalizeDateField(tanggal_mulai ?? startDate);
    const resolvedEndDate = resolvedStartDate
      ? normalizeDateField(tanggal_selesai ?? endDate) || resolvedStartDate
      : null;
    const resolvedStartTime = resolvedStartDate
      ? normalizeTimeField(jam_mulai ?? startTime)
      : null;
    const resolvedEndTime = resolvedStartDate
      ? normalizeTimeField(jam_selesai ?? endTime)
      : null;
    const resolvedStatus = status || TODO_STATUS.BELUM;
    const deferredStatus = resolvedStatus === TODO_STATUS.DITUNDA;
    const backendStatus = deferredStatus ? TODO_STATUS.BELUM : resolvedStatus;

    setError('');

    const payload = {
      judul: title,
      deskripsi: deskripsi ? String(deskripsi).trim() || null : null,
      status: backendStatus,
      tanggal_mulai: resolvedStartDate,
      tanggal_selesai: resolvedEndDate,
      jam_mulai: resolvedStartTime,
      jam_selesai: resolvedEndTime,
      is_done: backendStatus === TODO_STATUS.SELESAI,
    };

    let requestBody = payload;

    if (foto instanceof File || foto instanceof Blob) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, val]) => {
        if (val !== null && val !== undefined) {
          formData.append(key, String(val));
        }
      });
      formData.append('foto', foto);
      requestBody = formData;
    }

    try {
      const res = await apiRequest('/api/todos', {
        method: 'POST',
        token,
        body: requestBody,
      });
      
      let created = res?.data;

      if (created) {
        if (deferredStatus) setDeferredOverride(created.id, true);
        created = applyDeferredStatus(created, deferredRef.current);
        setTodos((prev) => [created, ...prev]);
      } else {
        const data = await fetchTodos();
        const newest = data[0] || null;

        if (deferredStatus && newest) setDeferredOverride(newest.id, true);
        setTodos(data.map((item) => applyDeferredStatus(item, deferredRef.current)));
        created = newest ? applyDeferredStatus(newest, deferredRef.current) : null;
      }

      if (created?.id && resolvedStartDate) {
        setScheduleEntry(created.id, {
          startDate: resolvedStartDate,
          startTime: resolvedStartTime || '',
          endDate: resolvedEndDate || resolvedStartDate,
          endTime: resolvedEndTime || '',
        });
      }

      if (created?.id && resolvedStatus === TODO_STATUS.SEDANG) {
        setStartEntry(created.id, new Date().toISOString());
      }

      notify(
        deferredStatus
          ? 'Tugas ditambahkan dengan status Ditunda.'
          : resolvedStartDate
            ? 'Tugas dan jadwal ditambahkan.'
            : 'Tugas ditambahkan.'
      );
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

  async function updateTodo(
    id,
    { judul, deskripsi, status, schedule: nextSchedule, silent = false } = {}
  ) {
    if (pendingIds.includes(id)) return false;

    const currentTodo = todos.find((item) => item.id === id);
    if (currentTodo && getTodoStatus(currentTodo) === TODO_STATUS.SELESAI) {
      notify('Tugas selesai terkunci dan tidak bisa diedit.', 'error');
      return false;
    }

    const deferredStatus = status === TODO_STATUS.DITUNDA;
    const payload = {};

    if (judul !== undefined) {
      const title = judul.trim();
      if (!title) return false;
      payload.judul = title;
    }

    if (deskripsi !== undefined) {
      payload.deskripsi = deskripsi.trim();
    }

    if (status !== undefined && !deferredStatus) {
      payload.status = status;
      payload.is_done = status === TODO_STATUS.SELESAI;
    }

    if (nextSchedule !== undefined) {
      const normalized = normalizeScheduleEntry(nextSchedule);
      payload.tanggal_mulai = normalized?.startDate
        ? normalizeDateField(normalized.startDate)
        : null;
      payload.tanggal_selesai = normalized?.endDate
        ? normalizeDateField(normalized.endDate)
        : null;
      payload.jam_mulai = normalized?.startTime
        ? normalizeTimeField(normalized.startTime)
        : null;
      payload.jam_selesai = normalized?.endTime
        ? normalizeTimeField(normalized.endTime)
        : null;
    }

    if (deferredStatus && Object.keys(payload).length === 0) {
      setDeferredOverride(id, true);
      setTodos((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: TODO_STATUS.DITUNDA, is_done: 0 }
            : item
        )
      );
      if (!silent) notify('Status tugas ditunda.');
      return true;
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

        if (status !== undefined) {
          setDeferredOverride(id, deferredStatus);
        }

        setTodos((prev) =>
          prev.map((item) =>
            item.id === id
              ? applyDeferredStatus(
                  res?.data || { ...item, ...payload },
                  deferredRef.current
                )
              : item
          )
        );
      }

      if (nextSchedule !== undefined) {
        setScheduleEntry(id, nextSchedule);
      }

      if (!silent) notify('Perubahan disimpan.');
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

  async function setTodoStatus(todo, nextStatus, options = {}) {
    if (!todo || pendingIds.includes(todo.id)) return false;
    if (!VALID_STATUSES.includes(nextStatus)) {
      return false;
    }

    const currentTodo = todos.find((item) => item.id === todo.id) || todo;
    const currentStatus = getTodoStatus(currentTodo);
    if (currentStatus === nextStatus) return true;

    if (currentStatus === TODO_STATUS.SELESAI && nextStatus !== TODO_STATUS.SELESAI) {
      notify('Tugas selesai terkunci dan tidak bisa dibuka kembali.', 'error');
      return false;
    }

    if (nextStatus === TODO_STATUS.DITUNDA) {
      setDeferredOverride(todo.id, true);
      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id
            ? { ...item, status: TODO_STATUS.DITUNDA, is_done: 0 }
            : item
        )
      );
      notify('Status tugas ditunda.');
      return true;
    }

    setError('');
    markPending(todo.id, true);

    try {
      const nextDone = nextStatus === TODO_STATUS.SELESAI;
      const res = await apiRequest(`/api/todos/${todo.id}`, {
        method: 'PUT',
        token,
        body: { is_done: nextDone, status: nextStatus },
      });

      setDeferredOverride(todo.id, false);
      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id
            ? res?.data || { ...item, is_done: nextDone ? 1 : 0, status: nextStatus }
            : item
        )
      );

      if (nextDone) {
        setCompletionEntry(
          todo.id,
          options.completedAt || new Date().toISOString()
        );
      } else if (currentStatus === TODO_STATUS.SELESAI) {
        setCompletionEntry(todo.id, null);
      }

      if (nextStatus === TODO_STATUS.SEDANG && options.startedAt) {
        setStartEntry(todo.id, options.startedAt);
      } else if (nextStatus === TODO_STATUS.BELUM) {
        setStartEntry(todo.id, null);
      }

      return true;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal memperbarui status tugas.';
        setError(message);
        notify(message, 'error');
      }

      return false;
    } finally {
      markPending(todo.id, false);
    }
  }

  async function completeTodo(todo, { completedAt, schedule } = {}) {
    if (!todo || pendingIds.includes(todo.id)) return false;

    const currentTodo = todos.find((item) => item.id === todo.id) || todo;

    if (getTodoStatus(currentTodo) === TODO_STATUS.SELESAI) return false;

    try {
      const materials = await listMaterials(todo.id);
      const pending = materials.filter(
        (material) => getMaterialStatus(material) !== TODO_STATUS.SELESAI
      );

      if (pending.length > 0) {
        notify(
          `Selesaikan ${pending.length} materi dulu sebelum menandai tugas selesai.`,
          'error',
          { force: true }
        );
        return false;
      }
    } catch (err) {
      const message = err.message || 'Gagal memeriksa materi tugas.';
      setError(message);
      notify(message, 'error');
      return false;
    }

    if (schedule !== undefined) {
      const saved = await updateTodo(todo.id, { schedule, silent: true });
      if (!saved) return false;
    }

    return setTodoStatus(todo, TODO_STATUS.SELESAI, { completedAt });
  }

  async function syncTaskStatus(todo, nextStatus) {
    if (!todo || pendingIds.includes(todo.id)) return false;
    if (!nextStatus || !VALID_STATUSES.includes(nextStatus)) return false;
    if (nextStatus === TODO_STATUS.SELESAI) return false;

    const currentTodo = todos.find((item) => item.id === todo.id) || todo;
    const currentStatus = getTodoStatus(currentTodo);

    if (currentStatus === TODO_STATUS.SELESAI) return false;
    if (currentStatus === nextStatus) {
      if (nextStatus === TODO_STATUS.BELUM) setStartEntry(todo.id, null);
      return true;
    }

    if (nextStatus === TODO_STATUS.DITUNDA) {
      setDeferredOverride(todo.id, true);
      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id
            ? { ...item, status: TODO_STATUS.DITUNDA, is_done: 0 }
            : item
        )
      );
      return true;
    }

    setError('');
    markPending(todo.id, true);

    try {
      const res = await apiRequest(`/api/todos/${todo.id}`, {
        method: 'PUT',
        token,
        body: { is_done: false, status: nextStatus },
      });

      setDeferredOverride(todo.id, false);
      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id
            ? res?.data || { ...item, is_done: 0, status: nextStatus }
            : item
        )
      );

      if (nextStatus === TODO_STATUS.BELUM) setStartEntry(todo.id, null);

      return true;
    } catch (err) {
      if (!handleAuthError(err)) {
        const message = err.message || 'Gagal menyelaraskan status tugas.';
        setError(message);
      }

      return false;
    } finally {
      markPending(todo.id, false);
    }
  }

  async function setTodoDone(todo, nextDone, { successMessage = '' } = {}) {
    const ok = await setTodoStatus(
      todo,
      nextDone ? TODO_STATUS.SELESAI : TODO_STATUS.BELUM
    );

    if (!ok) return false;

    if (successMessage) notify(successMessage);

    return true;
  }

  function toggleTodo(todo) {
    return setTodoDone(todo, getTodoStatus(todo) !== TODO_STATUS.SELESAI);
  }

  function restoreTodos(items) {
    if (!items.length) return;

    setTodos((prev) => {
      const existing = new Set(prev.map((item) => item.id));
      const restored = items
        .map((item) => applyDeferredStatus(item.todo, deferredRef.current))
        .filter((todo) => !existing.has(todo.id));

      return restored.length ? [...restored, ...prev] : prev;
    });
  }

  function undoPendingDeletes() {
    window.clearTimeout(deleteTimerRef.current);
    deleteTimerRef.current = null;

    const items = Array.from(pendingDeletesRef.current.values());
    pendingDeletesRef.current.clear();

    if (!items.length) {
      notify('Tugas sudah dihapus.');
      return;
    }

    restoreTodos(items);
    notify(
      items.length === 1
        ? 'Tugas dikembalikan.'
        : `${items.length} tugas dikembalikan.`
    );
  }

  async function commitPendingDeletes() {
    const items = Array.from(pendingDeletesRef.current.values());
    pendingDeletesRef.current.clear();

    if (!items.length) return;

    const results = await Promise.allSettled(
      items.map(({ todo }) =>
        apiRequest(`/api/todos/${todo.id}`, {
          method: 'DELETE',
          token,
        })
      )
    );

    const deletedIds = [];
    const failed = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        deletedIds.push(items[index].todo.id);
      } else {
        failed.push({ ...items[index], error: result.reason });
      }
    });

    if (deletedIds.length) {
      clearDeferredOverrides(deletedIds);
      removeCompletionEntries(deletedIds);
      removeStartEntries(deletedIds);

      setSchedule((prev) => {
        const next = { ...prev };
        let changed = false;

        for (const id of deletedIds) {
          if (id in next) {
            delete next[id];
            changed = true;
          }
        }

        if (!changed) return prev;

        persistSchedule(user, next);
        return next;
      });

      await Promise.all(
        deletedIds.map((id) => removeTodoLibrary(id).catch(() => {}))
      );
    }

    if (!failed.length) return;

    const authFailure = failed.find((item) => isAuthError(item.error));
    if (authFailure) {
      handleAuthError(authFailure.error);
      return;
    }

    restoreTodos(failed);

    const message =
      failed.length === 1
        ? failed[0].error?.message || 'Gagal menghapus tugas.'
        : `${failed.length} tugas gagal dihapus.`;

    setError(message);
    notify(message, 'error');
  }

  function scheduleDeleteCommit() {
    window.clearTimeout(deleteTimerRef.current);
    deleteTimerRef.current = window.setTimeout(() => {
      deleteTimerRef.current = null;
      commitPendingDeletes();
    }, DELETE_COMMIT_MS);
  }

  function deleteTodo(todo) {
    if (pendingDeletesRef.current.has(todo.id)) return false;

    setError('');
    pendingDeletesRef.current.set(todo.id, { todo });
    setTodos((prev) => prev.filter((item) => item.id !== todo.id));
    scheduleDeleteCommit();

    const count = pendingDeletesRef.current.size;

    notify(count === 1 ? 'Tugas dihapus.' : `${count} tugas dihapus.`, 'success', {
      actionLabel: 'Urungkan',
      duration: UNDO_WINDOW_MS,
      force: true,
      onAction: undoPendingDeletes,
    });

    return true;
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
    const notStarted = [];
    const inProgress = [];
    const deferred = [];
    const done = [];

    for (const todo of todos) {
      const status = getTodoStatus(todo);

      if (status === TODO_STATUS.SEDANG) {
        inProgress.push(todo);
      } else if (status === TODO_STATUS.DITUNDA) {
        deferred.push(todo);
      } else if (status === TODO_STATUS.SELESAI) {
        done.push(todo);
      } else {
        notStarted.push(todo);
      }
    }

    const active = [...inProgress, ...deferred, ...notStarted];
    const total = todos.length;
    const today = todayKey();
    const scheduledToday = todos.filter((todo) => isTodoOnDate(todo, schedule, today));
    const overdue = todos.filter((todo) => isTodoOverdue(todo, schedule, now));

    return {
      active,
      notStarted,
      inProgress,
      deferred,
      done,
      total,
      activeCount: active.length,
      notStartedCount: notStarted.length,
      inProgressCount: inProgress.length,
      deferredCount: deferred.length,
      doneCount: done.length,
      progress: total > 0 ? Math.round((done.length / total) * 100) : 0,
      scheduledToday,
      overdue,
    };
  }, [todos, schedule, now]);

  const effectiveName = profileName.trim() || user?.nama?.trim() || 'kamu';
  const firstName = effectiveName.split(/\s+/)[0] || 'kamu';
  const initial = effectiveName.charAt(0).toUpperCase() || 'K';

  const value = {
    session,
    token,
    user,
    todos,
    schedule,
    completions,
    starts,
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
    completeTodo,
    syncTaskStatus,
    setTodoStatus,
    deleteTodo,
    saveDisplayName,
    clearError,
    notify,
    runToastAction,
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