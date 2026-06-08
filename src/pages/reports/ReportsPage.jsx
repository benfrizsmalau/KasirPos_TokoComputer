import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { Separator } from '../../components/ui/separator.jsx'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { shiftRepository } from '../../db/repositories/shiftRepository.js'
import { formatMoney } from '../../domain/money.js'
import { buildShiftSummary } from '../../domain/shiftService.js'

export function ReportsPage() {
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10))
  const [shifts, setShifts] = useState([])
  const [dailySummary, setDailySummary] = useState({ totalOmzet: 0, totalTransactions: 0, discountTotal: 0, breakdown: {} })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const dayShifts = await shiftRepository.findByDate(dateFilter)
    const shiftsWithData = await Promise.all(
      dayShifts.map(async shift => {
        const transactions = await saleRepository.findByShift(shift.id)
        return { ...shift, ...buildShiftSummary(transactions), transactions }
      })
    )

    const breakdown = { TUNAI: 0, TRANSFER: 0, QRIS: 0, DEBIT: 0 }
    for (const shift of shiftsWithData) {
      for (const method of Object.keys(breakdown)) {
        breakdown[method] += shift.paymentBreakdown?.[method] || 0
      }
    }

    setShifts(shiftsWithData)
    setDailySummary({
      totalOmzet: shiftsWithData.reduce((sum, shift) => sum + shift.totalOmzet, 0),
      totalTransactions: shiftsWithData.reduce((sum, shift) => sum + shift.totalTransactions, 0),
      discountTotal: shiftsWithData.reduce((sum, shift) => sum + shift.totalDiscount, 0),
      breakdown,
    })
    setLoading(false)
  }, [dateFilter])

  useEffect(() => { load() }, [load])

  const displayDate = new Date(dateFilter).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Laporan" />

      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Label htmlFor="reports-date" className="text-sm">Tanggal:</Label>
          <Input id="reports-date" type="date" value={dateFilter} onChange={event => setDateFilter(event.target.value)} className="w-40 font-mono" />
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Memuat...</p>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-mono">Ringkasan Harian</CardTitle>
                <p className="text-xs text-muted-foreground">{displayDate}</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Omzet</p>
                    <p className="font-mono font-bold text-xl text-primary">{formatMoney(dailySummary.totalOmzet)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Jumlah Transaksi</p>
                    <p className="font-mono font-bold text-xl">{dailySummary.totalTransactions}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Diskon</p>
                    <p className="font-mono font-semibold">{formatMoney(dailySummary.discountTotal)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Jumlah Shift</p>
                    <p className="font-mono font-semibold">{shifts.length}</p>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  {Object.entries(dailySummary.breakdown).map(([method, amount]) => (
                    <div key={method}>
                      <p className="text-xs text-muted-foreground">{method}</p>
                      <p className="font-mono font-semibold">{formatMoney(amount)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Detail Per Shift</h2>
              {shifts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Tidak ada data shift untuk tanggal ini</p>
              ) : (
                <div className="space-y-4">
                  {shifts.map(shift => (
                    <Card key={shift.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base font-mono">Shift {shift.shiftType}</CardTitle>
                          <Badge variant={shift.status === 'OPEN' ? 'default' : 'secondary'}>{shift.status === 'OPEN' ? 'Aktif' : 'Selesai'}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">Kasir: {shift.cashierName}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Omzet</p>
                            <p className="font-mono font-bold text-primary">{formatMoney(shift.totalOmzet)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Transaksi</p>
                            <p className="font-mono font-semibold">{shift.totalTransactions}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Diskon</p>
                            <p className="font-mono">{formatMoney(shift.totalDiscount)}</p>
                          </div>
                        </div>
                        {shift.transactions?.length > 0 && (
                          <>
                            <Separator className="my-3" />
                            <div className="max-h-48 overflow-y-auto rounded border border-border">
                              <table className="w-full text-xs">
                                <thead className="bg-muted/30 sticky top-0">
                                  <tr>
                                    <th className="text-left p-2">No. Nota</th>
                                    <th className="text-center p-2">Status</th>
                                    <th className="text-right p-2">Total</th>
                                    <th className="text-center p-2">Bayar</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {shift.transactions.map(tx => (
                                    <tr key={tx.id} className="border-t border-border">
                                      <td className="p-2 font-mono">{tx.receiptNumber}</td>
                                      <td className="text-center p-2"><Badge variant={tx.status === 'VOID' ? 'destructive' : 'outline'} className="text-xs">{tx.status}</Badge></td>
                                      <td className="text-right p-2 font-mono">{formatMoney(tx.grandTotal)}</td>
                                      <td className="text-center p-2">{tx.paymentMethod}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
