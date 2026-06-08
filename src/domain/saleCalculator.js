// src/domain/saleCalculator.js

export function calculateItemDiscount(gross, discountType, discountValue) {
  if (!discountValue) return 0
  const raw = discountType === 'PERCENT'
    ? Math.floor(gross * discountValue / 100)
    : discountValue
  return Math.min(raw, gross)
}

export function calculateLineTotal(qty, unitPrice, discountType, discountValue) {
  const gross = qty * unitPrice
  const discount = calculateItemDiscount(gross, discountType, discountValue)
  return Math.max(0, gross - discount)
}

export function calculateDiscountAmount(subtotal, discountType, discountValue) {
  if (!discountValue) return 0
  const raw = discountType === 'PERCENT'
    ? Math.floor(subtotal * discountValue / 100)
    : discountValue
  return Math.min(raw, subtotal)
}

export function calculateTransaction(items, txDiscountType, txDiscountValue) {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const discountTotal = calculateDiscountAmount(subtotal, txDiscountType, txDiscountValue)
  const grandTotal = Math.max(0, subtotal - discountTotal)
  return { subtotal, discountTotal, grandTotal }
}

export function calculateChange(grandTotal, paidAmount) {
  return paidAmount - grandTotal
}
