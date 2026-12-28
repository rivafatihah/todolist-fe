import TaskDetailView from '@/components/dashboard/task-detail-view';

export const instant = false;

export const metadata = {
  title: 'Detail tugas',
};

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function normalizeOrigin(value) {
  return firstValue(value) === 'ringkasan' ? 'ringkasan' : 'tugas';
}

function normalizeId(value) {
  const raw = firstValue(value);
  if (raw === undefined || raw === null) return '';
  return String(raw);
}

export default async function TaskDetailPage({ params, searchParams }) {
  const resolvedParams = (await params) || {};
  const query = (await searchParams) || {};

  return (
    <TaskDetailView
      todoId={normalizeId(resolvedParams.id)}
      from={normalizeOrigin(query.dari)}
    />
  );
}
