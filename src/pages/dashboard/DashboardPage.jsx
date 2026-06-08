import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Receipt, ShoppingCart, TrendingUp } from 'lucide-react'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.jsx'
import { Skeleton } from '../../components/ui/skeleton.jsx'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { shiftRepository } from '../../db/repositories/shiftRepository.js'
import { formatMoney } from '../../domain/money.js'
import { buildShiftSummary } from '../../domain/shiftService.js'
import { useShiftStore } from '../../store/shiftStore.js'

function StatCard({ title, value, sub, icon: Icon, loading }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            {loading ? <Skeleton className="h-7 w-32 mt-1" /> : <p className="font-mono text-2xl font-bold mt-1">{value}</p>}
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className="p-2 bg-primary/10 rounded-lg">
            <Icon className="w-4 h-4 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const activeShift = useShiftStore(state => state.activeShift)
  const [todayShifts, setTodayShifts] = useState([])
  const [todaySummary, setTodaySummary] = useState({ totalOmzet: 0, totalTransactions: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const todayKey = new Date().toISOString().slice(0, 10)
      const shifts = await shiftRepository.findByDate(todayKey)
      const shiftsWithSummary = await Promise.all(
        shifts.map(async shift => {
          const transactions = await saleRepository.findByShift(shift.id)
          return { ...shift, ...buildShiftSummary(transactions) }
        })
      )

      setTodayShifts(shiftsWithSummary)
      setTodaySummary({
        totalOmzet: shiftsWithSummary.reduce((sum, shift) => sum + shift.totalOmzet, 0),
        totalTransactions: shiftsWithSummary.reduce((sum, shift) => sum + shift.totalTransactions, 0),
      })
      setLoading(false)
    }

    load()
  }, [activeShift])

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Dashboard" description={today} />

      <div className="p-6 space-y-6">
        {activeShift ? (
          <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/30 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <div>
                <p className="text-sm font-semibold">Shift {activeShift.shiftType} sedang berjalan</p>
                <p className="text-xs text-muted-foreground">Kasir: {activeShift.cashierName}</p>
              </div>
            </div>
            <Link to="/sales">
              <Button size="sm" className="gap-2">
                <ShoppingCart className="w-4 h-4" />
                Buka Kasir
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-muted/30 border border-border rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-muted-foreground rounded-full" />
              <p className="text-sm text-muted-foreground">Tidak ada shift aktif</p>
            </div>
            <Link to="/sales">
              <Button size="sm" variant="outline" className="gap-2">
                <Clock className="w-4 h-4" />
                Buka Shift
              </Button>
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Omzet Hari Ini" value={formatMoney(todaySummary.totalOmzet)} icon={TrendingUp} loading={loading} />
          <StatCard title="Jumlah Transaksi" value={todaySummary.totalTransactions} icon={Receipt} loading={loading} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Shift Hari Ini</h2>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : todayShifts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Belum ada shift hari ini</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {todayShifts.map(shift => (
                <Card key={shift.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-mono">Shift {shift.shiftType}</CardTitle>
                      <Badge variant={shift.status === 'OPEN' ? 'default' : 'secondary'}>
                        {shift.status === 'OPEN' ? 'Aktif' : 'Selesai'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{shift.cashierName}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Omzet</p>
                        <p className="font-mono font-semibold text-primary">{formatMoney(shift.totalOmzet)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Transaksi</p>
                        <p className="font-mono font-semibold">{shift.totalTransactions}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
