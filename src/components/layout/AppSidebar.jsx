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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '../ui/sidebar.jsx'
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
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        render={
          <Link to={item.href} className="flex items-center gap-2">
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </Link>
        }
      />
    </SidebarMenuItem>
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
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-4">
        <div>
          <p className="font-mono font-bold text-sm tracking-wider text-primary">DUNIA KOMPUTER</p>
          <p className="text-xs text-muted-foreground">Point of Sale</p>
        </div>
        {activeShift && (
          <Badge variant="outline" className="mt-2 text-xs font-mono">
            Shift {activeShift.shiftType} Aktif
          </Badge>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {navItems.map(item => <SidebarLink key={item.href} item={item} active={isActive(item.href)} />)}
          </SidebarMenu>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Master Data</SidebarGroupLabel>
            <SidebarMenu>
              {masterItems.map(item => <SidebarLink key={item.href} item={item} active={isActive(item.href)} />)}
            </SidebarMenu>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>Laporan</SidebarGroupLabel>
          <SidebarMenu>
            {reportItems
              .filter(item => !item.adminOnly || isAdmin)
              .map(item => <SidebarLink key={item.href} item={item} active={isActive(item.href)} />)}
          </SidebarMenu>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarMenu>
              <SidebarLink item={{ label: 'Pengaturan', href: '/settings', icon: Settings }} active={isActive('/settings')} />
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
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
      </SidebarFooter>
    </Sidebar>
  )
}
