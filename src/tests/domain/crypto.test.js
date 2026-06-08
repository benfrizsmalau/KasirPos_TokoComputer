import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '../../domain/crypto.js'

describe('hashPassword + verifyPassword', () => {
  it('different hash each call (salted)', async () => {
    const h1 = await hashPassword('rahasia123')
    const h2 = await hashPassword('rahasia123')
    expect(h1).not.toBe(h2)
  })

  it('verifyPassword returns true for correct password', async () => {
    const hash = await hashPassword('rahasia123')
    expect(await verifyPassword('rahasia123', hash)).toBe(true)
  })

  it('verifyPassword returns false for wrong password', async () => {
    const hash = await hashPassword('rahasia123')
    expect(await verifyPassword('salah', hash)).toBe(false)
  })

  it('stored format is salt:hash', async () => {
    const hash = await hashPassword('test')
    expect(hash).toContain(':')
    const parts = hash.split(':')
    expect(parts).toHaveLength(2)
    expect(parts[0]).toHaveLength(32)  // 16 bytes salt = 32 hex chars
    expect(parts[1]).toHaveLength(64)  // SHA-256 = 64 hex chars
  })
})
