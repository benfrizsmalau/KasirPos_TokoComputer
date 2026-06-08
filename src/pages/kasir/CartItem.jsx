import { Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/button.jsx'
import { Input } from '../../components/ui/input.jsx'
import { formatMoney } from '../../domain/money.js'
import { useCartStore } from '../../store/cartStore.js'
import { DiscountInput } from './DiscountInput.jsx'

export function CartItem({ item }) {
  const updateItemQty = useCartStore(state => state.updateItemQty)
  const removeItem = useCartStore(state => state.removeItem)
  const updateItemDiscount = useCartStore(state => state.updateItemDiscount)

  return (
    <div className="border border-border rounded-lg p-3 space-y-2 bg-card">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{item.productName}</p>
          <p className="text-xs text-muted-foreground font-mono">{item.sku}</p>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
          onClick={() => removeItem(item.productId)}
          aria-label={`Hapus ${item.productName}`}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center border border-border rounded overflow-hidden">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 rounded-none text-lg leading-none"
            onClick={() => updateItemQty(item.productId, item.qty - 1)}
            aria-label={`Kurangi ${item.productName}`}
          >
            -
          </Button>
          <Input
            className="h-7 w-12 text-center border-0 rounded-none font-mono text-sm p-0"
            value={item.qty}
            onChange={event => updateItemQty(item.productId, parseInt(event.target.value, 10) || 1)}
            inputMode="numeric"
            aria-label={`Jumlah ${item.productName}`}
          />
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 rounded-none text-lg leading-none"
            onClick={() => updateItemQty(item.productId, item.qty + 1)}
            aria-label={`Tambah ${item.productName}`}
          >
            +
          </Button>
        </div>
        <span className="text-xs text-muted-foreground font-mono">x {formatMoney(item.unitPrice)}</span>
        <div className="ml-auto">
          <DiscountInput
            discountType={item.discountType}
            discountValue={item.discountValue}
            onChange={(type, value) => updateItemDiscount(item.productId, type, value)}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <span className="font-mono text-sm font-semibold text-primary">{formatMoney(item.lineTotal)}</span>
      </div>
    </div>
  )
}
