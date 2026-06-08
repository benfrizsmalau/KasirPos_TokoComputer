import { Outlet } from 'react-router-dom'
import { BackupReminderBanner } from '../shared/BackupReminderBanner.jsx'
import { AppSidebar } from './AppSidebar.jsx'

export function AppLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <BackupReminderBanner />
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
