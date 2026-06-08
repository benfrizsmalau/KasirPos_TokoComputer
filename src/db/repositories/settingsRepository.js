import { db } from '../localDb.js'

const DEFAULT_SETTINGS = {
  id: 'main',
  storeName: 'DUNIA KOMPUTER',
  storeAddress: 'JLN.RAYA ABEPURA DEPAN ONYX PLASA',
  receiptPrefix: 'JLC',
  receiptWidth: 'A5',
  resetReceiptMonthly: true,
  footerLine1: 'TERIMA KASIH ATAS KUNJUNGAN ANDA',
  footerNote1: 'Barang yang telah dibeli tidak dapat dikembalikan/ditukar',
  footerNote2: 'Terima kasih atas kunjungan Anda',
  shiftPagiStart: '08:00',
  shiftSoreStart: '14:00',
  emergencyPinHash: null,
  lastBackupAt: null,
  lastReceiptSequence: 0,
  lastReceiptYearMonth: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

export const settingsRepository = {
  async get() {
    let settings = await db.settings.get('main')
    if (!settings) {
      await db.settings.put(DEFAULT_SETTINGS)
      settings = DEFAULT_SETTINGS
    }
    return settings
  },

  async update(partial) {
    const current = await this.get()
    const updated = { ...current, ...partial, updatedAt: new Date().toISOString() }
    await db.settings.put(updated)
    return updated
  },
}
