import { Button } from '../../components/ui/button.jsx'
import { Input } from '../../components/ui/input.jsx'
import { formatMoneyInput, parseMoney } from '../../domain/money.js'

export function DiscountInput({ discountType, discountValue, onChange }) {
  function toggleType() {
    onChange(discountType === 'PERCENT' ? 'AMOUNT' : 'PERCENT', 0)
  }

  function handleChange(event) {
    const raw = discountType === 'PERCENT'
      ? parseFloat(event.target.value) || 0
      : parseMoney(event.target.value)
    onChange(discountType, raw)
  }

  return (
    <div className="flex gap-1">
      <Button
        type="button"
        size="sm"
        variant={discountType === 'PERCENT' ? 'default' : 'outline'}
        className="w-10 font-mono text-xs px-0"
        onClick={toggleType}
      >
        {discountType === 'PERCENT' ? '%' : 'Rp'}
      </Button>
      <Input
        className="h-8 text-sm font-mono"
        value={discountType === 'PERCENT' ? (discountValue || '') : (discountValue ? formatMoneyInput(discountValue) : '')}
        onChange={handleChange}
        inputMode={discountType === 'PERCENT' ? 'decimal' : 'numeric'}
        placeholder="0"
      />
    </div>
  )
}
