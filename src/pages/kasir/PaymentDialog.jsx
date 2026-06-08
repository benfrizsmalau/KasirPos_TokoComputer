import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Label } from '../../components/ui/label.jsx'
import { Separator } from '../../components/ui/separator.jsx'
import { MoneyInput } from '../../components/shared/MoneyInput.jsx'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { calculateChange } from '../../domain/saleCalculator.js'
import { formatMoney } from '../../domain/money.js'
import { formatReceipt } from '../../domain/print/receiptFormatter.js'
import { getNextReceiptNumber } from '../../hooks/useReceiptNumber.js'
import { useAuthStore } from '../../store/authStore.js'
import { useCartStore } from '../../store/cartStore.js'
import { useShiftStore } from '../../store/shiftStore.js'

const PAYMENT_METHODS = ['TUNAI', 'TRANSFER', 'QRIS', 'DEBIT']

export function PaymentDialog({ open, onOpenChange }) {
  const user = useAuthStore(state => state.user)
  const activeShift = useShiftStore(state => state.activeShift)
  const cartStore = useCartStore()
  const { subtotal, discountTotal, grandTotal } = cartStore.getTotals()
  const [paymentMethod, setPaymentMethod] = useState('TUNAI')
  const [paidAmount, setPaidAmount] = useState(0)
  const [saving, setSaving] = useState(false)
  const change = calculateChange(grandTotal, paidAmount)
  const canPay = paymentMethod !== 'TUNAI' || paidAmount >= grandTotal

  async function handleSave(andPrint = false) {
    if (!user || !activeShift) {
      toast.error('User atau shift aktif tidak ditemukan')
      return
    }

    setSaving(true)
    try {
      const receiptNumber = await getNextReceiptNumber()
      const settings = await settingsRepository.get()
      const now = new Date().toISOString()
      const effectivePaidAmount = paymentMethod === 'TUNAI' ? paidAmount : grandTotal
      const effectiveChange = paymentMethod === 'TUNAI' ? Math.max(0, change) : 0

      const sale = {
        receiptNumber,
        saleDate: now,
        cashierId: user.id,
        cashierName: user.displayName || user.username.toUpperCase(),
        shiftId: activeShift.id,
        shiftType: activeShift.shiftType,
        subtotal,
        discountTotal,
        discountType: cartStore.txDiscountType,
        discountValue: cartStore.txDiscountValue,
        grandTotal,
        paidAmount: effectivePaidAmount,
        changeAmount: effectiveChange,
        paymentMethod,
        status: 'PAID',
      }

      const items = cartStore.items.map(item => ({
        productId: item.productId,
        sku: item.sku,
        productName: item.productName,
        qty: item.qty,
        unitPrice: item.unitPrice,
        discountType: item.discountType,
        discountValue: item.discountValue,
        lineTotal: item.lineTotal,
      }))

      const { sale: savedSale, items: savedItems } = await saleRepository.createSaleWithItems({
        sale,
        items,
        cashierId: user.id,
      })

      cartStore.clearCart()
      toast.success(`Transaksi ${receiptNumber} berhasil`)
      onOpenChange(false)
      setPaidAmount(0)

      if (andPrint) {
        const receiptData = formatReceipt(savedSale, savedItems, settings)
        sessionStorage.setItem('invoiceData', JSON.stringify(receiptData))
        window.open('/print/invoice', '_blank')
      }
    } catch (err) {
      toast.error('Gagal simpan: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-mono">Pembayaran</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-muted/30 rounded-lg p-4 text-center">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-mono text-3xl font-bold text-primary">{formatMoney(grandTotal)}</p>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Metode Pembayaran</Label>
            <div className="grid grid-cols-4 gap-1 mt-1">
              {PAYMENT_METHODS.map(method => (
                <Button
                  key={method}
                  size="sm"
                  variant={paymentMethod === method ? 'default' : 'outline'}
                  className="text-xs font-mono"
                  onClick={() => setPaymentMethod(method)}
                >
                  {method}
                </Button>
              ))}
            </div>
          </div>

          {paymentMethod === 'TUNAI' && (
            <>
              <div className="space-y-1">
                <Label htmlFor="paid-amount">Jumlah Bayar</Label>
                <MoneyInput id="paid-amount" value={paidAmount} onChange={setPaidAmount} autoFocus />
              </div>

              <Separator />

              <div className="flex justify-between font-mono font-bold">
                <span>Kembalian</span>
                <span className={change < 0 ? 'text-destructive' : 'text-green-400'}>
                  {formatMoney(Math.max(0, change))}
                </span>
              </div>
            </>
          )}

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => handleSave(false)} disabled={saving || !canPay}>
              {saving ? '...' : 'Simpan'}
            </Button>
            <Button className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold" onClick={() => handleSave(true)} disabled={saving || !canPay}>
              {saving ? '...' : 'Simpan & Cetak'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
