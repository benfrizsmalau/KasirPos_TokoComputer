import { describe, it, expect } from 'vitest'
import { buildShiftSummary, getShiftTypeForTime } from '../../domain/shiftService.js'

describe('buildShiftSummary', () => {
  it('counts only PAID transactions', () => {
    const txs = [
      { status: 'PAID', grandTotal: 5200000, discountTotal: 0, paymentMethod: 'TUNAI' },
      { status: 'VOID', grandTotal: 300000, discountTotal: 0, paymentMethod: 'TUNAI' },
    ]
    const result = buildShiftSummary(txs)
    expect(result.totalOmzet).toBe(5200000)
    expect(result.totalTransactions).toBe(1)
  })

  it('VOID transactions not counted', () => {
    const txs = [
      { status: 'VOID', grandTotal: 1000000, discountTotal: 0, paymentMethod: 'TUNAI' },
    ]
    const result = buildShiftSummary(txs)
    expect(result.totalOmzet).toBe(0)
    expect(result.totalTransactions).toBe(0)
  })

  it('payment method breakdown', () => {
    const txs = [
      { status: 'PAID', grandTotal: 5000000, discountTotal: 0, paymentMethod: 'TUNAI' },
      { status: 'PAID', grandTotal: 1000000, discountTotal: 0, paymentMethod: 'TRANSFER' },
      { status: 'PAID', grandTotal: 500000, discountTotal: 0, paymentMethod: 'QRIS' },
    ]
    const result = buildShiftSummary(txs)
    expect(result.paymentBreakdown.TUNAI).toBe(5000000)
    expect(result.paymentBreakdown.TRANSFER).toBe(1000000)
    expect(result.paymentBreakdown.QRIS).toBe(500000)
    expect(result.paymentBreakdown.DEBIT).toBe(0)
  })

  it('counts discount from PAID transactions', () => {
    const txs = [
      { status: 'PAID', grandTotal: 4800000, discountTotal: 200000, paymentMethod: 'TUNAI' },
    ]
    const result = buildShiftSummary(txs)
    expect(result.totalDiscount).toBe(200000)
  })

  it('returns empty summary for empty array', () => {
    const result = buildShiftSummary([])
    expect(result.totalOmzet).toBe(0)
    expect(result.totalTransactions).toBe(0)
  })
})

describe('getShiftTypeForTime', () => {
  it('08:00 → PAGI (shift start)', () => {
    expect(getShiftTypeForTime('08:00', '08:00', '14:00')).toBe('PAGI')
  })
  it('13:59 → PAGI (before afternoon)', () => {
    expect(getShiftTypeForTime('13:59', '08:00', '14:00')).toBe('PAGI')
  })
  it('14:00 → SORE (afternoon start)', () => {
    expect(getShiftTypeForTime('14:00', '08:00', '14:00')).toBe('SORE')
  })
  it('20:00 → SORE', () => {
    expect(getShiftTypeForTime('20:00', '08:00', '14:00')).toBe('SORE')
  })
})
