import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const productRepository = {
  async findAll(activeOnly = false) {
    if (activeOnly) return (await db.products.toArray()).filter(product => product.isActive)
    return db.products.toArray()
  },
  async findById(id) {
    return db.products.get(id)
  },
  async findBySku(sku) {
    return db.products.where('sku').equals(sku).first()
  },
  async search(query, activeOnly = true) {
    const q = query.toLowerCase()
    let products = activeOnly
      ? (await db.products.toArray()).filter(product => product.isActive)
      : await db.products.toArray()
    return products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q)
    )
  },
  async create(data) {
    const product = {
      id: uuidv4(),
      isActive: true,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.products.add(product)
    return product
  },
  async update(id, partial) {
    await db.products.update(id, { ...partial, updatedAt: new Date().toISOString() })
    return db.products.get(id)
  },
  async updateStock(id, newStock) {
    await db.products.update(id, { currentStock: newStock, updatedAt: new Date().toISOString() })
  },
}
