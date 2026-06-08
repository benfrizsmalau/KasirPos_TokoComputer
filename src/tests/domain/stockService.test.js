import { describe, it, expect } from 'vitest'
import { buildStockMovement, validateStockReduction } from '../../domain/stockService.js'

describe('buildStockMovement', () => {
  it('SALE: stock decreases', () => {
    const mv = buildStockMovement('prod-1', 'SALE', 2, 10, 'sale-1', 'user-1')
    expect(mv.quantity).toBe(-2)
    expect(mv.stockBefore).toBe(10)
    expect(mv.stockAfter).toBe(8)
    expect(mv.movementType).toBe('SALE')
  })

  it('VOID: stock restored', () => {
    const mv = buildStockMovement('prod-1', 'VOID', 2, 8, 'sale-1', 'user-1')
    expect(mv.quantity).toBe(2)
    expect(mv.stockAfter).toBe(10)
  })

  it('ADJUST_IN: stock increases', () => {
    const mv = buildStockMovement('prod-1', 'ADJUST_IN', 5, 10, 'adj-1', 'user-1')
    expect(mv.quantity).toBe(5)
    expect(mv.stockAfter).toBe(15)
  })

  it('ADJUST_OUT: stock decreases', () => {
    const mv = buildStockMovement('prod-1', 'ADJUST_OUT', 3, 10, 'adj-1', 'user-1')
    expect(mv.quantity).toBe(-3)
    expect(mv.stockAfter).toBe(7)
  })
})

describe('validateStockReduction', () => {
  it('returns true if stock sufficient', () => {
    expect(validateStockReduction(10, 5, false)).toBe(true)
  })
  it('returns false if stock insufficient and minus not allowed', () => {
    expect(validateStockReduction(2, 5, false)).toBe(false)
  })
  it('returns true if minus stock allowed', () => {
    expect(validateStockReduction(0, 5, true)).toBe(true)
  })
  it('returns true if qty exactly equals stock', () => {
    expect(validateStockReduction(5, 5, false)).toBe(true)
  })
})
