import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const supplierRepository = {
  async findAll(activeOnly = false) {
    if (activeOnly) return (await db.suppliers.toArray()).filter(item => item.isActive)
    return db.suppliers.toArray()
  },
  async create(data) {
    const item = {
      id: uuidv4(), isActive: true,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.suppliers.add(item)
    return item
  },
  async update(id, partial) {
    await db.suppliers.update(id, { ...partial, updatedAt: new Date().toISOString() })
    return db.suppliers.get(id)
  },
}
