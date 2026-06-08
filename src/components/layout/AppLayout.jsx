import { Outlet } from 'react-router-dom'

export function AppLayout() {
  return (
    <div className="flex h-screen bg-background">
      <aside className="w-56 border-r border-border bg-card flex flex-col p-4 gap-2 shrink-0">
        <span className="font-mono text-xs text-muted-foreground">Sidebar — Phase 3</span>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
