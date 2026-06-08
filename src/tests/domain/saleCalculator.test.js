import { describe, it, expect } from 'vitest'
import {
  calculateLineTotal,
  calculateItemDiscount,
  calculateDiscountAmount,
  calculateTransaction,
  calculateChange,
} from '../../domain/saleCalculator.js'

describe('calculateItemDiscount', () => {
  it('AMOUNT: returns discount value directly', () => {
    expect(calculateItemDiscount(5200000, 'AMOUNT', 200000)).toBe(200000)
  })
  it('PERCENT: calculates percent of gross', () => {
    expect(calculateItemDiscount(300000, 'PERCENT', 10)).toBe(30000)
  })
  it('cannot exceed gross', () => {
    expect(calculateItemDiscount(100000, 'AMOUNT', 200000)).toBe(100000)
  })
  it('returns 0 for zero discount', () => {
    expect(calculateItemDiscount(5200000, 'AMOUNT', 0)).toBe(0)
  })
})

describe('calculateLineTotal', () => {
  it('qty * price - item discount', () => {
    expect(calculateLineTotal(1, 5200000, 'AMOUNT', 0)).toBe(5200000)
  })
  it('2 items with 5% discount', () => {
    expect(calculateLineTotal(2, 150000, 'PERCENT', 5)).toBe(285000)
  })
  it('never negative', () => {
    expect(calculateLineTotal(1, 100000, 'AMOUNT', 500000)).toBe(0)
  })
})

describe('calculateDiscountAmount', () => {
  it('AMOUNT: returns value directly', () => {
    expect(calculateDiscountAmount(5500000, 'AMOUNT', 500000)).toBe(500000)
  })
  it('PERCENT: calculates from subtotal', () => {
    expect(calculateDiscountAmount(1000000, 'PERCENT', 10)).toBe(100000)
  })
  it('cannot exceed subtotal', () => {
    expect(calculateDiscountAmount(100000, 'AMOUNT', 200000)).toBe(100000)
  })
})

describe('calculateTransaction', () => {
  it('subtotal is sum of all lineTotals', () => {
    const items = [{ lineTotal: 5200000 }, { lineTotal: 300000 }]
    const result = calculateTransaction(items, 'AMOUNT', 0)
    expect(result.subtotal).toBe(5500000)
    expect(result.discountTotal).toBe(0)
    expect(result.grandTotal).toBe(5500000)
  })
  it('transaction discount subtracted from subtotal', () => {
    const items = [{ lineTotal: 1000000 }]
    const result = calculateTransaction(items, 'PERCENT', 10)
    expect(result.discountTotal).toBe(100000)
    expect(result.grandTotal).toBe(900000)
  })
  it('grandTotal never negative', () => {
    const items = [{ lineTotal: 100000 }]
    const result = calculateTransaction(items, 'AMOUNT', 500000)
    expect(result.grandTotal).toBe(0)
  })
})

describe('calculateChange', () => {
  it('change = paid - total', () => {
    expect(calculateChange(5200000, 6000000)).toBe(800000)
  })
  it('negative if underpaid', () => {
    expect(calculateChange(5200000, 5000000)).toBe(-200000)
  })
  it('0 if exact', () => {
    expect(calculateChange(5200000, 5200000)).toBe(0)
  })
})
