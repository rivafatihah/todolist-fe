'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getCountsForTodos } from '@/lib/task-library';
import { useDashboard } from './dashboard-provider';

const TaskLibraryContext = createContext(null);

const emptyCount = Object.freeze({
  attachments: 0,
  materials: 0,
  materialsDone: 0,
  materialsPending: 0,
  startedAt: '',
});

export default function TaskLibraryProvider({ children }) {
  const { user, todos, loading } = useDashboard();
  const [counts, setCounts] = useState({});
  const requestRef = useRef(0);

  useEffect(() => {
    if (loading || !user) return undefined;

    const ids = todos
      .map((todo) => todo.id)
      .filter((id) => id !== undefined && id !== null && id !== '');

    if (!ids.length) return undefined;

    let cancelled = false;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;

    getCountsForTodos(ids)
      .then((next) => {
        if (!cancelled && requestRef.current === requestId) setCounts(next);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [todos, loading, user]);

  const refreshTodoCount = useCallback(
    async (todoId) => {
      if (!user || todoId === undefined || todoId === null) return;

      try {
        const next = await getCountsForTodos([todoId]);
        setCounts((prev) => ({ ...prev, ...next }));
      } catch {
        return;
      }
    },
    [user]
  );

  const getTodoCounts = useCallback(
    (todoId) => counts[String(todoId)] || emptyCount,
    [counts]
  );

  const value = useMemo(
    () => ({
      counts,
      getTodoCounts,
      refreshTodoCount,
    }),
    [counts, getTodoCounts, refreshTodoCount]
  );

  return (
    <TaskLibraryContext.Provider value={value}>
      {children}
    </TaskLibraryContext.Provider>
  );
}

export function useTaskLibrary() {
  const context = useContext(TaskLibraryContext);

  if (!context) {
    throw new Error('useTaskLibrary must be used inside TaskLibraryProvider.');
  }

  return context;
}
