// src/domain/shiftService.js

export function buildShiftSummary(transactions) {
  const paid = transactions.filter(t => t.status === 'PAID')
  const totalOmzet = paid.reduce((sum, t) => sum + t.grandTotal, 0)
  const totalDiscount = paid.reduce((sum, t) => sum + (t.discountTotal || 0), 0)
  const paymentBreakdown = paid.reduce(
    (acc, t) => {
      acc[t.paymentMethod] = (acc[t.paymentMethod] || 0) + t.grandTotal
      return acc
    },
    { TUNAI: 0, TRANSFER: 0, QRIS: 0, DEBIT: 0 }
  )
  return {
    totalTransactions: paid.length,
    totalOmzet,
    totalDiscount,
    paymentBreakdown,
  }
}

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + m
}

export function getShiftTypeForTime(currentTime, pagiStart, soreStart) {
  const current = timeToMinutes(currentTime)
  const sore = timeToMinutes(soreStart)
  return current >= sore ? 'SORE' : 'PAGI'
}
