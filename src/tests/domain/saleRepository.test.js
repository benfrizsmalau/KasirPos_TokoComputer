import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '../../db/localDb.js'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { productRepository } from '../../db/repositories/productRepository.js'

describe('saleRepository atomic transaction', () => {
  beforeEach(async () => {
    await db.sales.clear()
    await db.sale_items.clear()
    await db.products.clear()
    await db.stock_movements.clear()
  })

  it('saves sale, items and reduces stock atomically', async () => {
    // Setup product with stock
    await productRepository.create({
      sku: 'TEST-001',
      name: 'Test Product',
      sellPrice: 100000,
      buyPrice: 80000,
      currentStock: 10,
      minStock: 2,
      unit: 'Unit',
    })
    const product = await productRepository.findBySku('TEST-001')

    const sale = {
      receiptNumber: 'JLC-26-06-00001',
      saleDate: new Date().toISOString(),
      cashierId: 'user-1',
      cashierName: 'ANDI',
      shiftId: 'shift-1',
      shiftType: 'PAGI',
      subtotal: 200000,
      discountTotal: 0,
      discountType: 'AMOUNT',
      discountValue: 0,
      grandTotal: 200000,
      paidAmount: 200000,
      changeAmount: 0,
      paymentMethod: 'TUNAI',
      status: 'PAID',
    }

    const items = [{
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      qty: 2,
      unitPrice: 100000,
      discountType: 'AMOUNT',
      discountValue: 0,
      lineTotal: 200000,
    }]

    const { sale: saved } = await saleRepository.createSaleWithItems({
      sale, items, cashierId: 'user-1',
    })

    expect(saved.receiptNumber).toBe('JLC-26-06-00001')

    // Stock should be reduced from 10 to 8
    const updatedProduct = await productRepository.findById(product.id)
    expect(updatedProduct.currentStock).toBe(8)

    // Stock movement should exist
    const movements = await db.stock_movements.toArray()
    expect(movements).toHaveLength(1)
    expect(movements[0].movementType).toBe('SALE')
    expect(movements[0].quantity).toBe(-2)
  })

  it('void sale restores stock', async () => {
    await productRepository.create({
      sku: 'TEST-002',
      name: 'Test Product 2',
      sellPrice: 100000,
      buyPrice: 80000,
      currentStock: 10,
      minStock: 2,
      unit: 'Unit',
    })
    const product = await productRepository.findBySku('TEST-002')

    const sale = {
      receiptNumber: 'JLC-26-06-00002',
      saleDate: new Date().toISOString(),
      cashierId: 'user-1',
      cashierName: 'ANDI',
      shiftId: 'shift-1',
      shiftType: 'PAGI',
      subtotal: 100000,
      discountTotal: 0,
      discountType: 'AMOUNT',
      discountValue: 0,
      grandTotal: 100000,
      paidAmount: 100000,
      changeAmount: 0,
      paymentMethod: 'TUNAI',
      status: 'PAID',
    }

    const items = [{
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      qty: 1,
      unitPrice: 100000,
      discountType: 'AMOUNT',
      discountValue: 0,
      lineTotal: 100000,
    }]

    const { sale: saved } = await saleRepository.createSaleWithItems({
      sale, items, cashierId: 'user-1',
    })

    // Void it
    await saleRepository.voidSale(saved.id, 'Test void', 'admin-1')

    // Check sale status
    const { sale: voided } = await saleRepository.findById(saved.id)
    expect(voided.status).toBe('VOID')

    // Stock should be restored from 9 to 10
    const updatedProduct = await productRepository.findById(product.id)
    expect(updatedProduct.currentStock).toBe(10)
  })
})
