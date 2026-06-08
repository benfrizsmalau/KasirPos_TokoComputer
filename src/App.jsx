import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Providers } from './providers.jsx'

const PlaceholderPage = ({ name }) => (
  <div className="flex items-center justify-center h-screen bg-background">
    <p className="text-muted-foreground font-mono text-sm">{name}</p>
  </div>
)

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/setup" element={<PlaceholderPage name="SetupPage" />} />
          <Route path="/login" element={<PlaceholderPage name="LoginPage" />} />
          <Route path="/forgot-password" element={<PlaceholderPage name="ForgotPasswordPage" />} />

          {/* App */}
          <Route path="/" element={<PlaceholderPage name="DashboardPage" />} />
          <Route path="/kasir" element={<PlaceholderPage name="KasirPage" />} />
          <Route path="/master/products" element={<PlaceholderPage name="ProductsPage" />} />
          <Route path="/master/categories" element={<PlaceholderPage name="CategoriesPage" />} />
          <Route path="/master/brands" element={<PlaceholderPage name="BrandsPage" />} />
          <Route path="/master/suppliers" element={<PlaceholderPage name="SuppliersPage" />} />
          <Route path="/history" element={<PlaceholderPage name="HistoryPage" />} />
          <Route path="/reports" element={<PlaceholderPage name="ReportsPage" />} />
          <Route path="/settings" element={<PlaceholderPage name="SettingsPage" />} />

          {/* Print routes */}
          <Route path="/invoice/:receiptNumber" element={<PlaceholderPage name="InvoicePrintPage" />} />
          <Route path="/shift-report/:shiftId" element={<PlaceholderPage name="ShiftReportPrintPage" />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Providers>
  )
}
