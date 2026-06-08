// src/domain/print/receiptFormatter.js

import { formatMoney } from '../money.js'

/**
 * @param {Object} sale - sale record from DB
 * @param {Array} items - sale_items records from DB
 * @param {Object} settings - settings record from DB
 * @returns {Object} formatted receipt ready for InvoicePrintPage component
 */
export function formatReceipt(sale, items, settings) {
  const date = new Date(sale.saleDate)
  const dateStr = `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`
  const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`

  const formattedItems = items.map((item, index) => {
    const discDisplay = item.discountValue > 0
      ? (item.discountType === 'PERCENT' ? `${item.discountValue}%` : `Rp ${formatMoney(item.discountValue)}`)
      : ''

    return {
      no: index + 1,
      productName: item.productName,
      qty: `${item.qty} ${item.unit || 'Unit'}`,
      unitPrice: formatMoney(item.unitPrice),
      discDisplay,
      lineTotal: formatMoney(item.lineTotal),
    }
  })

  return {
    storeName: settings.storeName,
    storeAddress: settings.storeAddress,
    receiptNumber: sale.receiptNumber,
    dateStr,
    timeStr,
    cashierName: sale.cashierName,
    shiftType: sale.shiftType,
    items: formattedItems,
    subtotal: formatMoney(sale.subtotal),
    discountTotal: formatMoney(sale.discountTotal),
    grandTotal: formatMoney(sale.grandTotal),
    paidAmount: formatMoney(sale.paidAmount),
    changeAmount: formatMoney(sale.changeAmount),
    paymentMethod: sale.paymentMethod,
    footerLine1: settings.footerLine1 || 'TERIMA KASIH ATAS KUNJUNGAN ANDA',
    footerNote1: settings.footerNote1 || 'Barang yang telah dibeli tidak dapat dikembalikan/ditukar',
    footerNote2: settings.footerNote2 || 'Terima kasih atas kunjungan Anda',
  }
}
