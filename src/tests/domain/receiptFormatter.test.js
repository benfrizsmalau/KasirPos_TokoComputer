import { describe, it, expect } from 'vitest'
import { formatReceipt } from '../../domain/print/receiptFormatter.js'

const mockSettings = {
  storeName: 'DUNIA KOMPUTER',
  storeAddress: 'JLN.RAYA ABEPURA',
  footerLine1: 'TERIMA KASIH',
  footerNote1: 'Barang tidak bisa ditukar',
  footerNote2: 'Terima kasih',
}

const mockSale = {
  receiptNumber: 'JLC-26-06-00001',
  saleDate: '2026-06-08T10:27:08.000Z',
  cashierName: 'ANDI',
  shiftType: 'PAGI',
  subtotal: 5835000,
  discountTotal: 15000,
  grandTotal: 5820000,
  paidAmount: 6000000,
  changeAmount: 180000,
  paymentMethod: 'TUNAI',
  status: 'PAID',
}

const mockItems = [
  { productName: 'NOTEBOOK LENOVO', qty: 1, unitPrice: 5200000, discountType: 'AMOUNT', discountValue: 0, lineTotal: 5200000 },
  { productName: 'MOUSE LOGITECH', qty: 2, unitPrice: 150000, discountType: 'PERCENT', discountValue: 5, lineTotal: 285000 },
]

describe('formatReceipt', () => {
  it('formats receipt number and cashier', () => {
    const result = formatReceipt(mockSale, mockItems, mockSettings)
    expect(result.receiptNumber).toBe('JLC-26-06-00001')
    expect(result.cashierName).toBe('ANDI')
    expect(result.shiftType).toBe('PAGI')
  })

  it('formats money with en-US comma separators', () => {
    const result = formatReceipt(mockSale, mockItems, mockSettings)
    expect(result.grandTotal).toBe('5,820,000')
    expect(result.paidAmount).toBe('6,000,000')
    expect(result.changeAmount).toBe('180,000')
  })

  it('formats items correctly', () => {
    const result = formatReceipt(mockSale, mockItems, mockSettings)
    expect(result.items).toHaveLength(2)
    expect(result.items[0].no).toBe(1)
    expect(result.items[1].discDisplay).toBe('5%')
    expect(result.items[0].discDisplay).toBe('')
  })

  it('includes store info from settings', () => {
    const result = formatReceipt(mockSale, mockItems, mockSettings)
    expect(result.storeName).toBe('DUNIA KOMPUTER')
    expect(result.footerLine1).toBe('TERIMA KASIH')
  })
})
