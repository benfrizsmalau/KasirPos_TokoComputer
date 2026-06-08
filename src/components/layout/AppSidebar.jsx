import { Link, useLocation } from 'react-router-dom'
import {
  BarChart3,
  FolderOpen,
  History,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Truck,
} from 'lucide-react'
import { Badge } from '../ui/badge.jsx'
import { useAuthStore } from '../../store/authStore.js'
import { useShiftStore } from '../../store/shiftStore.js'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Penjualan', href: '/sales', icon: ShoppingCart },
]

const masterItems = [
  { label: 'Produk', href: '/master/products', icon: Package },
  { label: 'Kategori', href: '/master/categories', icon: FolderOpen },
  { label: 'Brand', href: '/master/brands', icon: Tag },
  { label: 'Supplier', href: '/master/suppliers', icon: Truck },
]

const reportItems = [
  { label: 'Riwayat', href: '/history', icon: History },
  { label: 'Laporan', href: '/reports', icon: BarChart3, adminOnly: true },
]

function SidebarLink({ item, active }) {
  const Icon = item.icon

  return (
    <Link
      to={item.href}
      className={`flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${
        active
          ? 'bg-primary/15 text-primary'
          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

function SidebarSection({ label, children }) {
  return (
    <div className="space-y-1">
      {label && <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">{label}</p>}
      {children}
    </div>
  )
}

export function AppSidebar() {
  const location = useLocation()
  const user = useAuthStore(state => state.user)
  const logout = useAuthStore(state => state.logout)
  const activeShift = useShiftStore(state => state.activeShift)
  const clearShift = useShiftStore(state => state.clearShift)
  const isAdmin = user?.role === 'ADMIN'

  function isActive(href) {
    return location.pathname === href || location.pathname.startsWith(`${href}/`)
  }

  function handleLogout() {
    clearShift()
    logout()
  }

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-border bg-card">
      <div className="p-4">
        <div>
          <p className="font-mono font-bold text-sm tracking-wider text-primary">DUNIA KOMPUTER</p>
          <p className="text-xs text-muted-foreground">Point of Sale</p>
        </div>
        {activeShift && (
          <Badge variant="outline" className="mt-2 text-xs font-mono">
            Shift {activeShift.shiftType} Aktif
          </Badge>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <div className="space-y-6">
          <SidebarSection>
            {navItems.map(item => <SidebarLink key={item.href} item={item} active={isActive(item.href)} />)}
          </SidebarSection>

          {isAdmin && (
            <SidebarSection label="Master Data">
              {masterItems.map(item => <SidebarLink key={item.href} item={item} active={isActive(item.href)} />)}
            </SidebarSection>
          )}

          <SidebarSection label="Laporan">
            {reportItems
              .filter(item => !item.adminOnly || isAdmin)
              .map(item => <SidebarLink key={item.href} item={item} active={isActive(item.href)} />)}
          </SidebarSection>

          {isAdmin && (
            <SidebarSection>
              <SidebarLink item={{ label: 'Pengaturan', href: '/settings', icon: Settings }} active={isActive('/settings')} />
            </SidebarSection>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.displayName || user?.username}</p>
            <p className="text-xs text-muted-foreground">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
