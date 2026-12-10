import DashboardProvider from '@/components/dashboard/dashboard-provider';
import DashboardShell from '@/components/dashboard/dashboard-shell';
import TaskLibraryProvider from '@/components/dashboard/task-library-provider';

export const metadata = {
  title: {
    default: 'Dashboard',
    template: '%s | Kiroku',
  },
  description: 'Kelola daftar tugas harianmu di Kiroku.',
};

export default function DashboardLayout({ children }) {
  return (
    <DashboardProvider>
      <TaskLibraryProvider>
        <DashboardShell>{children}</DashboardShell>
      </TaskLibraryProvider>
    </DashboardProvider>
  );
}
