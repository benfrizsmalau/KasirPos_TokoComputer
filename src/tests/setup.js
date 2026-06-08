// src/tests/setup.js
import '@testing-library/jest-dom'
import 'fake-indexeddb/auto'

function createStorage() {
  const values = new Map()

  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
    clear: () => values.clear(),
  }
}

if (!globalThis.localStorage) {
  globalThis.localStorage = createStorage()
}

if (!globalThis.sessionStorage) {
  globalThis.sessionStorage = createStorage()
}
