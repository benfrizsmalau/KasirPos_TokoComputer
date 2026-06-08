// src/domain/receiptNumber.js

export function generateReceiptNumber(prefix, yy, mm, sequence) {
  const seq = String(sequence).padStart(5, '0')
  return `${prefix}-${yy}-${mm}-${seq}`
}

export function shouldResetSequence(prevYearMonth, currentYearMonth) {
  return prevYearMonth !== currentYearMonth
}

export function getYearMonth(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2)
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yearMonth = `${date.getFullYear()}-${mm}`
  return { yy, mm, yearMonth }
}
