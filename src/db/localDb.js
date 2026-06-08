// src/db/localDb.js
import Dexie from 'dexie'

export const db = new Dexie('DuniaKomputerDB')

db.version(1).stores({
  // Single-record config
  settings: 'id',

  // Users — &username = unique index
  users: 'id, &username, role, isActive',

  // Master data
  categories: 'id, name, isActive',
  brands:     'id, name, isActive',
  suppliers:  'id, name, isActive',

  // Products — &sku = unique
  products: 'id, &sku, barcode, categoryId, brandId, supplierId, isActive, name',

  // Shifts
  shifts: 'id, status, cashierId, shiftType, openedAt, closedAt',

  // Transactions
  sales:       'id, &receiptNumber, saleDate, cashierId, shiftId, status, paymentMethod',
  sale_items:  'id, saleId, productId',

  // Stock
  stock_movements: 'id, productId, movementType, createdAt',

  // Audit
  audit_logs: 'id, userId, action, entity, entityId, createdAt',
})

export default db
