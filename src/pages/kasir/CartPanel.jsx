import { useState } from 'react'
import { ShoppingCart, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/button.jsx'
import { Separator } from '../../components/ui/separator.jsx'
import { formatMoney } from '../../domain/money.js'
import { useCartStore } from '../../store/cartStore.js'
import { CartItem } from './CartItem.jsx'
import { DiscountInput } from './DiscountInput.jsx'
import { PaymentDialog } from './PaymentDialog.jsx'

export function CartPanel() {
  const { items, txDiscountType, txDiscountValue, setTxDiscount, getTotals, clearCart } = useCartStore()
  const [paymentOpen, setPaymentOpen] = useState(false)
  const { subtotal, discountTotal, grandTotal } = getTotals()

  return (
    <div className="flex flex-col h-full border-l border-border">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-muted-foreground" />
          <span className="font-mono font-semibold text-sm">Keranjang</span>
          {items.length > 0 && (
            <span className="bg-primary text-primary-foreground rounded-full text-xs px-1.5 py-0.5 font-mono">
              {items.length}
            </span>
          )}
        </div>
        {items.length > 0 && (
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={clearCart} aria-label="Kosongkan keranjang">
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm gap-2">
            <ShoppingCart className="w-8 h-8 opacity-30" />
            <p>Keranjang kosong</p>
          </div>
        ) : (
          items.map(item => <CartItem key={item.productId} item={item} />)
        )}
      </div>

      {items.length > 0 && (
        <div className="border-t border-border p-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">Diskon Transaksi</span>
            <div className="w-40">
              <DiscountInput discountType={txDiscountType} discountValue={txDiscountValue} onChange={setTxDiscount} />
            </div>
          </div>

          <Separator />

          <div className="space-y-1.5 font-mono text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            {discountTotal > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Diskon</span>
                <span className="text-destructive">- {formatMoney(discountTotal)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base text-primary">
              <span>Total</span>
              <span>{formatMoney(grandTotal)}</span>
            </div>
          </div>

          <Button className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold text-base h-11" onClick={() => setPaymentOpen(true)}>
            Bayar
          </Button>
        </div>
      )}

      <PaymentDialog open={paymentOpen} onOpenChange={setPaymentOpen} />
    </div>
  )
}
