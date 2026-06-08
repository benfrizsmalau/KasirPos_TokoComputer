import { forwardRef } from 'react'
import { formatMoneyInput, parseMoney } from '../../domain/money.js'
import { Input } from '../ui/input.jsx'

export const MoneyInput = forwardRef(function MoneyInput({ value, onChange, ...props }, ref) {
  function handleChange(event) {
    onChange(parseMoney(event.target.value))
  }

  return (
    <Input
      ref={ref}
      {...props}
      value={value ? formatMoneyInput(value) : ''}
      onChange={handleChange}
      inputMode="numeric"
    />
  )
})
