// src/domain/print/shiftReportFormatter.js

import { formatMoney } from '../money.js'

/**
 * @param {Object} shift - shift record from DB
 * @param {Array} sales - sales belonging to this shift (PAID status only)
 * @param {Object} settings - settings record
 * @returns {Object} formatted shift report ready for ShiftReportPrintPage
 */
export function formatShiftReport(shift, sales, settings) {
  const openDate = new Date(shift.openedAt)
  const closeDate = shift.closedAt ? new Date(shift.closedAt) : new Date()

  const formatDateTime = (d) => {
    const date = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`
    const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    return `${date} ${time}`
  }

  const paidSales = sales.filter(s => s.status === 'PAID')

  const paymentBreakdown = {
    TUNAI: 0,
    TRANSFER: 0,
    QRIS: 0,
    DEBIT: 0,
  }

  let totalOmzet = 0
  let totalDiscount = 0

  for (const sale of paidSales) {
    paymentBreakdown[sale.paymentMethod] = (paymentBreakdown[sale.paymentMethod] || 0) + sale.grandTotal
    totalOmzet += sale.grandTotal
    totalDiscount += sale.discountTotal || 0
  }

  return {
    storeName: settings.storeName,
    storeAddress: settings.storeAddress,
    shiftType: shift.shiftType,
    cashierName: shift.cashierName,
    openedAt: formatDateTime(openDate),
    closedAt: formatDateTime(closeDate),
    totalTransactions: paidSales.length,
    totalOmzet: formatMoney(totalOmzet),
    totalDiscount: formatMoney(totalDiscount),
    paymentBreakdown: {
      TUNAI: formatMoney(paymentBreakdown.TUNAI),
      TRANSFER: formatMoney(paymentBreakdown.TRANSFER),
      QRIS: formatMoney(paymentBreakdown.QRIS),
      DEBIT: formatMoney(paymentBreakdown.DEBIT),
    },
    recentSales: paidSales.slice(-10).reverse().map(s => ({
      receiptNumber: s.receiptNumber,
      grandTotal: formatMoney(s.grandTotal),
      paymentMethod: s.paymentMethod,
    })),
  }
}
