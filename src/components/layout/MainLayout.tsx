import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { PomodoroProvider } from '@/contexts/PomodoroContext';
import { PomodoroCompletionModal } from '@/components/pomodoro/PomodoroCompletionModal';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <PomodoroProvider>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background">
          <AppSidebar />
          <main className="flex-1 overflow-auto">
            <header className="sticky top-0 z-10 bg-background border-b-2 border-border p-4">
              <SidebarTrigger className="border-2 border-border p-2 hover:bg-accent transition-colors" />
            </header>
            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
        <PomodoroCompletionModal />
      </SidebarProvider>
    </PomodoroProvider>
  );
}
