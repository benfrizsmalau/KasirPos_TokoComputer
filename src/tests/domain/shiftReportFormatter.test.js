import { describe, it, expect } from 'vitest'
import { formatShiftReport } from '../../domain/print/shiftReportFormatter.js'

const settings = {
  storeName: 'DUNIA KOMPUTER',
  storeAddress: 'JLN.RAYA ABEPURA',
}

const shift = {
  id: 'shift-1',
  shiftType: 'PAGI',
  cashierName: 'ANDI',
  status: 'CLOSED',
  openedAt: '2026-06-08T08:00:00.000Z',
  closedAt: '2026-06-08T14:00:00.000Z',
}

const sales = [
  { id: 's1', receiptNumber: 'JLC-26-06-00001', grandTotal: 500000, discountTotal: 0, paymentMethod: 'TUNAI', status: 'PAID' },
  { id: 's2', receiptNumber: 'JLC-26-06-00002', grandTotal: 1500000, discountTotal: 50000, paymentMethod: 'TRANSFER', status: 'PAID' },
  { id: 's3', receiptNumber: 'JLC-26-06-00003', grandTotal: 200000, discountTotal: 0, paymentMethod: 'TUNAI', status: 'VOID' }, // should be excluded
]

describe('formatShiftReport', () => {
  it('counts only PAID transactions', () => {
    const result = formatShiftReport(shift, sales, settings)
    expect(result.totalTransactions).toBe(2)
  })

  it('sums omzet from PAID only', () => {
    const result = formatShiftReport(shift, sales, settings)
    expect(result.totalOmzet).toBe('2,000,000')
  })

  it('breaks down payment methods', () => {
    const result = formatShiftReport(shift, sales, settings)
    expect(result.paymentBreakdown.TUNAI).toBe('500,000')
    expect(result.paymentBreakdown.TRANSFER).toBe('1,500,000')
    expect(result.paymentBreakdown.QRIS).toBe('0')
  })

  it('includes shift metadata', () => {
    const result = formatShiftReport(shift, sales, settings)
    expect(result.shiftType).toBe('PAGI')
    expect(result.cashierName).toBe('ANDI')
  })
})
