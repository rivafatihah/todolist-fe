import TasksView from '@/components/dashboard/tasks-view';

export const instant = false;

export const metadata = {
  title: 'Tugas',
};

export default function TasksPage() {
  return <TasksView />;
}
