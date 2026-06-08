// src/domain/crypto.js

function generateSalt() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function sha256hex(str) {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(str)
  )
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function hashPassword(password) {
  const salt = generateSalt()
  const hash = await sha256hex(salt + password)
  return `${salt}:${hash}`
}

export async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':')
  const check = await sha256hex(salt + password)
  return check === hash
}

// Alias for emergency PIN (same mechanism)
export const hashPin = hashPassword
export const verifyPin = verifyPassword
