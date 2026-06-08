import { useCallback, useEffect, useState } from 'react'
import { XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { DataTable } from '../../components/shared/DataTable.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { formatMoney } from '../../domain/money.js'
import { formatReceipt } from '../../domain/print/receiptFormatter.js'
import { useAuthStore } from '../../store/authStore.js'

export function HistoryPage() {
  const user = useAuthStore(state => state.user)
  const isAdmin = user?.role === 'ADMIN'
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [voidTarget, setVoidTarget] = useState(null)
  const [voidReason, setVoidReason] = useState('')
  const [detailTarget, setDetailTarget] = useState(null)
  const [detailItems, setDetailItems] = useState([])
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10))

  const load = useCallback(async () => {
    setLoading(true)
    const results = await saleRepository.findByDateRange(dateFilter, `${dateFilter}T23:59:59`)
    results.sort((a, b) => b.saleDate.localeCompare(a.saleDate))
    setSales(results)
    setLoading(false)
  }, [dateFilter])

  useEffect(() => { load() }, [load])

  async function openDetail(sale) {
    const { items } = await saleRepository.findById(sale.id)
    setDetailTarget(sale)
    setDetailItems(items)
  }

  async function handlePrintInvoice(sale) {
    try {
      const { sale: savedSale, items } = await saleRepository.findById(sale.id)
      const settings = await settingsRepository.get()
      const receiptData = formatReceipt(savedSale, items, settings)
      sessionStorage.setItem('invoiceData', JSON.stringify(receiptData))
      window.open('/print/invoice', '_blank')
    } catch (err) {
      toast.error('Gagal cetak invoice: ' + err.message)
    }
  }

  async function handleVoid() {
    if (!voidReason.trim()) {
      toast.error('Alasan void wajib diisi')
      return
    }

    try {
      await saleRepository.voidSale(voidTarget.id, voidReason, user.id)
      toast.success(`Nota ${voidTarget.receiptNumber} di-void`)
      setVoidTarget(null)
      setVoidReason('')
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const columns = [
    { accessorKey: 'receiptNumber', header: 'No. Nota', cell: ({ getValue }) => <span className="font-mono text-xs">{getValue()}</span> },
    {
      accessorKey: 'saleDate',
      header: 'Waktu',
      cell: ({ getValue }) => <span className="text-xs text-muted-foreground font-mono">{new Date(getValue()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>,
    },
    { accessorKey: 'cashierName', header: 'Kasir' },
    { accessorKey: 'shiftType', header: 'Shift' },
    { accessorKey: 'grandTotal', header: 'Total', cell: ({ getValue }) => <span className="font-mono font-semibold">{formatMoney(getValue())}</span> },
    { accessorKey: 'paymentMethod', header: 'Bayar' },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <Badge variant={getValue() === 'VOID' ? 'destructive' : 'default'}>{getValue()}</Badge> },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => openDetail(row.original)}>Detail</Button>
          {row.original.status === 'PAID' && (
            <Button size="sm" variant="ghost" onClick={() => handlePrintInvoice(row.original)} aria-label={`Cetak ${row.original.receiptNumber}`}>
              Cetak
            </Button>
          )}
          {isAdmin && row.original.status === 'PAID' && (
            <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setVoidTarget(row.original)} aria-label={`Void ${row.original.receiptNumber}`}>
              <XCircle className="w-4 h-4" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Riwayat Transaksi" />

      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Label htmlFor="history-date" className="text-sm">Tanggal:</Label>
          <Input id="history-date" type="date" value={dateFilter} onChange={event => setDateFilter(event.target.value)} className="w-40 font-mono" />
        </div>

        {loading ? <p className="text-sm text-muted-foreground">Memuat...</p> : <DataTable columns={columns} data={sales} filterPlaceholder="Cari nota / kasir..." />}
      </div>

      <Dialog open={!!detailTarget} onOpenChange={() => setDetailTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-mono">{detailTarget?.receiptNumber}</DialogTitle>
          </DialogHeader>
          {detailTarget && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <span>Kasir: <span className="text-foreground">{detailTarget.cashierName}</span></span>
                <span>Shift: <span className="text-foreground">{detailTarget.shiftType}</span></span>
                <span>Bayar: <span className="text-foreground">{detailTarget.paymentMethod}</span></span>
                <span>Status: <Badge variant={detailTarget.status === 'VOID' ? 'destructive' : 'default'} className="text-xs">{detailTarget.status}</Badge></span>
              </div>
              <div className="border border-border rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-muted/30">
                    <tr>
                      <th className="text-left p-2">Produk</th>
                      <th className="text-center p-2">Qty</th>
                      <th className="text-right p-2">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailItems.map(item => (
                      <tr key={item.id} className="border-t border-border">
                        <td className="p-2">{item.productName}</td>
                        <td className="text-center p-2 font-mono">{item.qty}</td>
                        <td className="text-right p-2 font-mono">{formatMoney(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!voidTarget} onOpenChange={() => setVoidTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Void Transaksi</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Void nota <span className="font-mono text-foreground">{voidTarget?.receiptNumber}</span>? Stok akan dikembalikan.
            </p>
            <div className="space-y-1">
              <Label htmlFor="void-reason">Alasan Void *</Label>
              <Input id="void-reason" value={voidReason} onChange={event => setVoidReason(event.target.value)} placeholder="Masukkan alasan..." autoFocus />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setVoidTarget(null)}>Batal</Button>
              <Button variant="destructive" className="flex-1" onClick={handleVoid}>Void</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
