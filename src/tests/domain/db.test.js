// src/tests/domain/db.test.js
import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '../../db/localDb.js'

describe('Dexie DB schema', () => {
  it('opens and has all 11 tables', async () => {
    await db.open()
    const tableNames = db.tables.map(t => t.name).sort()
    const expected = [
      'audit_logs', 'brands', 'categories', 'products',
      'sale_items', 'sales', 'settings', 'shifts',
      'stock_movements', 'suppliers', 'users',
    ].sort()
    expect(tableNames).toEqual(expected)
  })

  it('can add and retrieve a settings record', async () => {
    await db.settings.put({ id: 'test', value: 'hello' })
    const record = await db.settings.get('test')
    expect(record.value).toBe('hello')
  })

  it('users table enforces unique username', async () => {
    await db.users.add({ id: 'u1', username: 'admin', role: 'ADMIN' })
    await expect(
      db.users.add({ id: 'u2', username: 'admin', role: 'KASIR' })
    ).rejects.toThrow()
  })
})
