// src/domain/money.js

export function formatMoney(amount) {
  return new Intl.NumberFormat('en-US').format(amount)
}

export function formatMoneyDecimal(amount) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function parseMoney(str) {
  if (!str) return 0
  const cleaned = String(str).replace(/[^0-9]/g, '')
  return parseInt(cleaned, 10) || 0
}

export function formatMoneyInput(amount) {
  return formatMoney(amount)
}
