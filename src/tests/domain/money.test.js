import { describe, it, expect } from 'vitest'
import { formatMoney, formatMoneyDecimal, parseMoney, formatMoneyInput } from '../../domain/money.js'

describe('formatMoney', () => {
  it('formats 5200000 as 5,200,000', () => {
    expect(formatMoney(5200000)).toBe('5,200,000')
  })
  it('formats 0', () => {
    expect(formatMoney(0)).toBe('0')
  })
  it('formats 300000', () => {
    expect(formatMoney(300000)).toBe('300,000')
  })
})

describe('formatMoneyDecimal', () => {
  it('formats with 2 decimals', () => {
    expect(formatMoneyDecimal(5200000)).toBe('5,200,000.00')
  })
  it('formats 0 as 0.00', () => {
    expect(formatMoneyDecimal(0)).toBe('0.00')
  })
})

describe('parseMoney', () => {
  it('strips non-digits and returns integer', () => {
    expect(parseMoney('5,200,000')).toBe(5200000)
  })
  it('returns 0 for empty string', () => {
    expect(parseMoney('')).toBe(0)
  })
  it('handles Rp prefix', () => {
    expect(parseMoney('Rp 5,200,000')).toBe(5200000)
  })
})

describe('formatMoneyInput', () => {
  it('formats number for input field (no decimal)', () => {
    expect(formatMoneyInput(5200000)).toBe('5,200,000')
  })
})
