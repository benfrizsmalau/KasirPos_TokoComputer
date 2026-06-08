import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { db } from '../../db/localDb.js'
import { productRepository } from '../../db/repositories/productRepository.js'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { HistoryPage } from '../../pages/history/HistoryPage.jsx'
import { useAuthStore } from '../../store/authStore.js'

async function resetDb() {
  await db.delete()
  await db.open()
}

async function createPaidSale() {
  const product = await productRepository.create({
    sku: 'PRN-001',
    name: 'Printer Epson L1300',
    sellPrice: 3500000,
    buyPrice: 3000000,
    currentStock: 5,
    minStock: 1,
    unit: 'Unit',
  })

  return saleRepository.createSaleWithItems({
    sale: {
      receiptNumber: 'DK-26-06-00001',
      saleDate: new Date().toISOString(),
      cashierId: 'cashier-1',
      cashierName: 'KASIR',
      shiftId: 'shift-1',
      shiftType: 'PAGI',
      subtotal: 3500000,
      discountTotal: 0,
      discountType: 'AMOUNT',
      discountValue: 0,
      grandTotal: 3500000,
      paidAmount: 4000000,
      changeAmount: 500000,
      paymentMethod: 'TUNAI',
      status: 'PAID',
    },
    items: [{
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      qty: 1,
      unit: product.unit,
      unitPrice: 3500000,
      discountType: 'AMOUNT',
      discountValue: 0,
      lineTotal: 3500000,
    }],
    cashierId: 'cashier-1',
  })
}

describe('history page', () => {
  beforeEach(async () => {
    await resetDb()
    sessionStorage.clear()
    useAuthStore.setState({ user: { id: 'cashier-1', username: 'kasir', displayName: 'KASIR', role: 'KASIR' } })
    await settingsRepository.update({
      storeName: 'DUNIA KOMPUTER',
      storeAddress: 'JLN.RAYA ABEPURA',
    })
    vi.spyOn(window, 'open').mockImplementation(() => null)
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    sessionStorage.clear()
    useAuthStore.setState({ user: null })
    await resetDb()
  })

  it('prints an invoice again from a saved sale', async () => {
    await createPaidSale()

    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    )

    expect(await screen.findByText('DK-26-06-00001')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Cetak DK-26-06-00001/ }))

    await waitFor(() => {
      expect(window.open).toHaveBeenCalledWith('/print/invoice', '_blank')
    })

    const invoiceData = JSON.parse(sessionStorage.getItem('invoiceData'))
    expect(invoiceData).toMatchObject({
      storeName: 'DUNIA KOMPUTER',
      receiptNumber: 'DK-26-06-00001',
      cashierName: 'KASIR',
      grandTotal: '3,500,000',
      paidAmount: '4,000,000',
      changeAmount: '500,000',
    })
    expect(invoiceData.items[0]).toMatchObject({
      productName: 'Printer Epson L1300',
      qty: '1 Unit',
      lineTotal: '3,500,000',
    })
  })
})
