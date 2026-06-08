import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const brandRepository = {
  async findAll(activeOnly = false) {
    if (activeOnly) return (await db.brands.toArray()).filter(item => item.isActive)
    return db.brands.toArray()
  },
  async create(name) {
    const item = {
      id: uuidv4(), name, isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.brands.add(item)
    return item
  },
  async update(id, partial) {
    await db.brands.update(id, { ...partial, updatedAt: new Date().toISOString() })
    return db.brands.get(id)
  },
}
