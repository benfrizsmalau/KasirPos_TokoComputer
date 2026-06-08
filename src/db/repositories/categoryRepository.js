import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const categoryRepository = {
  async findAll(activeOnly = false) {
    if (activeOnly) return (await db.categories.toArray()).filter(item => item.isActive)
    return db.categories.toArray()
  },
  async create(name) {
    const item = {
      id: uuidv4(), name, isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.categories.add(item)
    return item
  },
  async update(id, partial) {
    await db.categories.update(id, { ...partial, updatedAt: new Date().toISOString() })
    return db.categories.get(id)
  },
}
