import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'
import { buildStockMovement } from '../../domain/stockService.js'

export const saleRepository = {
  /**
   * Save transaction + items + reduce stock in one atomic Dexie transaction.
   * If any step fails, all are rolled back.
   */
  async createSaleWithItems({ sale, items, cashierId }) {
    const saleId = uuidv4()
    const now = new Date().toISOString()

    const saleRecord = {
      id: saleId,
      ...sale,
      createdAt: now,
      updatedAt: now,
    }

    const itemRecords = items.map(item => ({
      id: uuidv4(),
      saleId,
      ...item,
      createdAt: now,
    }))

    await db.transaction('rw', [db.sales, db.sale_items, db.products, db.stock_movements], async () => {
      await db.sales.add(saleRecord)
      await db.sale_items.bulkAdd(itemRecords)

      for (const item of items) {
        const product = await db.products.get(item.productId)
        if (!product) throw new Error(`Produk ${item.productId} tidak ditemukan`)

        const movement = buildStockMovement(
          item.productId, 'SALE', item.qty,
          product.currentStock, saleId, cashierId
        )
        await db.products.update(item.productId, { currentStock: movement.stockAfter })
        await db.stock_movements.add(movement)
      }
    })

    return { sale: saleRecord, items: itemRecords }
  },

  async voidSale(saleId, reason, adminId) {
    const sale = await db.sales.get(saleId)
    if (!sale || sale.status !== 'PAID') throw new Error('Transaksi tidak dapat di-void')
    const items = await db.sale_items.where('saleId').equals(saleId).toArray()

    await db.transaction('rw', [db.sales, db.products, db.stock_movements], async () => {
      await db.sales.update(saleId, {
        status: 'VOID',
        voidReason: reason,
        updatedAt: new Date().toISOString(),
      })

      for (const item of items) {
        const product = await db.products.get(item.productId)
        const movement = buildStockMovement(
          item.productId, 'VOID', item.qty,
          product.currentStock, saleId, adminId,
          `Void: ${reason}`
        )
        await db.products.update(item.productId, { currentStock: movement.stockAfter })
        await db.stock_movements.add(movement)
      }
    })
  },

  async findById(id) {
    const sale = await db.sales.get(id)
    const items = await db.sale_items.where('saleId').equals(id).toArray()
    return { sale, items }
  },

  async findByDateRange(startDate, endDate) {
    const all = await db.sales.toArray()
    return all.filter(s => s.saleDate >= startDate && s.saleDate <= endDate)
  },

  async findByShift(shiftId) {
    return db.sales.where('shiftId').equals(shiftId).toArray()
  },

  async getLastReceiptNumber(prefix) {
    const all = await db.sales.toArray()
    const matching = all
      .filter(s => s.receiptNumber.startsWith(prefix))
      .sort((a, b) => b.receiptNumber.localeCompare(a.receiptNumber))
    return matching[0]?.receiptNumber ?? null
  },
}
