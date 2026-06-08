import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const shiftRepository = {
  async getActiveShift() {
    return db.shifts.where('status').equals('OPEN').first()
  },
  async openShift({ cashierId, cashierName, shiftType }) {
    const shift = {
      id: uuidv4(),
      shiftType,
      cashierId,
      cashierName,
      status: 'OPEN',
      openedAt: new Date().toISOString(),
      closedAt: null,
      totalTransactions: 0,
      totalOmzet: 0,
      totalDiscount: 0,
      paymentBreakdown: { TUNAI: 0, TRANSFER: 0, QRIS: 0, DEBIT: 0 },
      notes: '',
      createdAt: new Date().toISOString(),
    }
    await db.shifts.add(shift)
    return shift
  },
  async closeShift(id, summary, notes = '') {
    const updates = {
      status: 'CLOSED',
      closedAt: new Date().toISOString(),
      notes,
      ...summary,
    }
    await db.shifts.update(id, updates)
    return db.shifts.get(id)
  },
  async findById(id) {
    return db.shifts.get(id)
  },
  async findByDate(dateStr) {
    const all = await db.shifts.toArray()
    return all.filter(s => s.openedAt.startsWith(dateStr))
  },
  async findAll() {
    return db.shifts.orderBy('openedAt').reverse().toArray()
  },
}
