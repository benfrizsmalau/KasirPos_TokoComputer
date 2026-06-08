import { describe, it, expect } from 'vitest'
import { generateReceiptNumber, shouldResetSequence, getYearMonth } from '../../domain/receiptNumber.js'

describe('generateReceiptNumber', () => {
  it('formats JLC-26-06-00003', () => {
    expect(generateReceiptNumber('JLC', '26', '06', 3)).toBe('JLC-26-06-00003')
  })
  it('pads sequence to 5 digits', () => {
    expect(generateReceiptNumber('JLC', '26', '06', 1)).toBe('JLC-26-06-00001')
  })
  it('does not truncate large sequences', () => {
    expect(generateReceiptNumber('JLC', '26', '06', 12345)).toBe('JLC-26-06-12345')
  })
  it('works with different prefix', () => {
    expect(generateReceiptNumber('DK', '26', '06', 1)).toBe('DK-26-06-00001')
  })
})

describe('shouldResetSequence', () => {
  it('returns true when month changes', () => {
    expect(shouldResetSequence('2026-05', '2026-06')).toBe(true)
  })
  it('returns false when same month', () => {
    expect(shouldResetSequence('2026-06', '2026-06')).toBe(false)
  })
  it('returns true when year changes', () => {
    expect(shouldResetSequence('2025-12', '2026-01')).toBe(true)
  })
})

describe('getYearMonth', () => {
  it('returns yy and mm from Date', () => {
    const d = new Date('2026-06-08')
    const { yy, mm, yearMonth } = getYearMonth(d)
    expect(yy).toBe('26')
    expect(mm).toBe('06')
    expect(yearMonth).toBe('2026-06')
  })
})
