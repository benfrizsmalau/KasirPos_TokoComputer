import { Outlet } from 'react-router-dom'
import { BackupReminderBanner } from '../shared/BackupReminderBanner.jsx'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '../ui/sidebar.jsx'
import { AppSidebar } from './AppSidebar.jsx'

export function AppLayout() {
  return (
    <SidebarProvider defaultOpen>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          <div className="flex items-center p-2 border-b border-border md:hidden">
            <SidebarTrigger />
          </div>
          <BackupReminderBanner />
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
