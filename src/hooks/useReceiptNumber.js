import { settingsRepository } from '../db/repositories/settingsRepository.js'
import { generateReceiptNumber, getYearMonth, shouldResetSequence } from '../domain/receiptNumber.js'

export async function getNextReceiptNumber() {
  const settings = await settingsRepository.get()
  const { yy, mm, yearMonth } = getYearMonth()
  const nextSeq = shouldResetSequence(settings.lastReceiptYearMonth, yearMonth)
    ? 1
    : (settings.lastReceiptSequence || 0) + 1

  await settingsRepository.update({
    lastReceiptSequence: nextSeq,
    lastReceiptYearMonth: yearMonth,
  })

  return generateReceiptNumber(settings.receiptPrefix || 'JLC', yy, mm, nextSeq)
}
