import NewTaskView from '@/components/dashboard/new-task-view';
import { parseDateKey } from '@/lib/calendar';

export const instant = false;

export const metadata = {
  title: 'Tambah tugas',
};

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function normalizeDate(value) {
  const raw = firstValue(value);
  if (typeof raw !== 'string' || !DATE_KEY_PATTERN.test(raw)) return '';
  return parseDateKey(raw) ? raw : '';
}

function normalizeOrigin(value) {
  return firstValue(value) === 'kalender' ? 'kalender' : 'tugas';
}

export default async function NewTaskPage({ searchParams }) {
  const params = (await searchParams) || {};

  return (
    <NewTaskView
      initialDate={normalizeDate(params.tanggal)}
      from={normalizeOrigin(params.dari)}
    />
  );
}
