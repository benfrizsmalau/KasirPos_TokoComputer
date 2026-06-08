import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const userRepository = {
  async findAll() {
    return db.users.toArray()
  },
  async findById(id) {
    return db.users.get(id)
  },
  async findByUsername(username) {
    return db.users.where('username').equals(username).first()
  },
  async create(data) {
    const user = {
      id: uuidv4(),
      ...data,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.users.add(user)
    return user
  },
  async update(id, partial) {
    await db.users.update(id, { ...partial, updatedAt: new Date().toISOString() })
    return db.users.get(id)
  },
  async updateLastLogin(id) {
    await db.users.update(id, { lastLoginAt: new Date().toISOString() })
  },
  async countAdmins() {
    return db.users.where({ role: 'ADMIN', isActive: true }).count()
  },
  async hasAnyUser() {
    const count = await db.users.count()
    return count > 0
  },
}
