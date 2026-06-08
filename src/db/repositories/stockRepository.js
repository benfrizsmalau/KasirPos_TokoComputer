import { db } from '../localDb.js'

export const stockRepository = {
  async addMovement(movement) {
    await db.stock_movements.add(movement)
  },
  async findByProduct(productId) {
    return db.stock_movements
      .where('productId').equals(productId)
      .sortBy('createdAt')
  },
  async findAll() {
    return db.stock_movements.orderBy('createdAt').reverse().toArray()
  },
}
