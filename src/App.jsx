import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Providers } from './providers.jsx'
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx'
import { RequireShift } from './components/auth/RequireShift.jsx'
import { AppLayout } from './components/layout/AppLayout.jsx'
import { LoginPage } from './pages/auth/LoginPage.jsx'
import { SetupPage } from './pages/auth/SetupPage.jsx'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.jsx'
import { BrandsPage } from './pages/master/BrandsPage.jsx'
import { CategoriesPage } from './pages/master/CategoriesPage.jsx'
import { ProductsPage } from './pages/master/ProductsPage.jsx'
import { SuppliersPage } from './pages/master/SuppliersPage.jsx'
import { KasirPage } from './pages/kasir/KasirPage.jsx'
import { InvoicePrintPage } from './pages/invoice/InvoicePrintPage.jsx'
import { ShiftReportPrintPage } from './pages/invoice/ShiftReportPrintPage.jsx'
import { DashboardPage } from './pages/dashboard/DashboardPage.jsx'
import { HistoryPage } from './pages/history/HistoryPage.jsx'
import { ReportsPage } from './pages/reports/ReportsPage.jsx'
import { SettingsPage } from './pages/settings/SettingsPage.jsx'

// Auth pages (created in T2-T3, placeholders until then)
const PlaceholderPage = ({ name }) => (
  <div className="flex items-center justify-center h-screen bg-background">
    <p className="text-muted-foreground font-mono text-sm">{name}</p>
  </div>
)

function ComingSoon({ name }) {
  return (
    <div className="flex items-center justify-center h-64 text-muted-foreground font-mono">
      {name} — coming in Phase 3
    </div>
  )
}

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/setup" element={<SetupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Print pages */}
          <Route path="/print/invoice" element={<InvoicePrintPage />} />
          <Route path="/print/shift-report" element={<ShiftReportPrintPage />} />

          {/* Protected + AppLayout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="sales"
              element={
                <RequireShift>
                  <KasirPage />
                </RequireShift>
              }
            />
            <Route path="master/categories" element={
              <ProtectedRoute requireAdmin><CategoriesPage /></ProtectedRoute>
            } />
            <Route path="master/brands" element={
              <ProtectedRoute requireAdmin><BrandsPage /></ProtectedRoute>
            } />
            <Route path="master/suppliers" element={
              <ProtectedRoute requireAdmin><SuppliersPage /></ProtectedRoute>
            } />
            <Route path="master/products" element={
              <ProtectedRoute requireAdmin><ProductsPage /></ProtectedRoute>
            } />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="reports" element={<ProtectedRoute requireAdmin><ReportsPage /></ProtectedRoute>} />
            <Route path="settings" element={<ProtectedRoute requireAdmin><SettingsPage /></ProtectedRoute>} />
            <Route index element={<Navigate to="/sales" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </Providers>
  )
}
