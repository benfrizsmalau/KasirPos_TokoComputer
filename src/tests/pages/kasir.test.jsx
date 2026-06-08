import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { db } from '../../db/localDb.js'
import { productRepository } from '../../db/repositories/productRepository.js'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { useAuthStore } from '../../store/authStore.js'
import { useCartStore } from '../../store/cartStore.js'
import { useShiftStore } from '../../store/shiftStore.js'
import { KasirPage } from '../../pages/kasir/KasirPage.jsx'

async function resetDb() {
  await db.delete()
  await db.open()
}

describe('kasir page', () => {
  beforeEach(async () => {
    await resetDb()
    useCartStore.getState().clearCart()
    useAuthStore.setState({ user: { id: 'cashier-1', username: 'kasir', displayName: 'KASIR', role: 'KASIR' } })
    useShiftStore.setState({
      activeShift: {
        id: 'shift-1',
        cashierId: 'cashier-1',
        cashierName: 'KASIR',
        shiftType: 'PAGI',
        status: 'OPEN',
        openedAt: new Date().toISOString(),
      },
    })
    await settingsRepository.update({ receiptPrefix: 'DK', lastReceiptSequence: 0, lastReceiptYearMonth: null })
  })

  afterEach(async () => {
    await resetDb()
    useCartStore.getState().clearCart()
    useAuthStore.setState({ user: null })
    useShiftStore.setState({ activeShift: null })
  })

  it('adds a searched product to cart and saves a paid sale', async () => {
    const product = await productRepository.create({
      sku: 'MOU-001',
      name: 'Mouse Wireless',
      sellPrice: 150000,
      buyPrice: 100000,
      currentStock: 3,
      minStock: 1,
      unit: 'Unit',
    })

    render(
      <MemoryRouter>
        <KasirPage />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText(/Cari produk/), { target: { value: 'mouse' } })
    fireEvent.click(await screen.findByRole('button', { name: /Mouse Wireless/ }))
    expect(await screen.findByText('Keranjang')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Bayar' }))
    fireEvent.change(await screen.findByLabelText('Jumlah Bayar'), { target: { value: '200,000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))

    await waitFor(async () => {
      const sales = await saleRepository.findByShift('shift-1')
      expect(sales).toHaveLength(1)
    })

    const sales = await saleRepository.findByShift('shift-1')
    expect(sales[0]).toMatchObject({
      cashierId: 'cashier-1',
      grandTotal: 150000,
      paidAmount: 200000,
      changeAmount: 50000,
      paymentMethod: 'TUNAI',
      status: 'PAID',
    })
    await expect(productRepository.findById(product.id)).resolves.toMatchObject({ currentStock: 2 })
    expect(useCartStore.getState().items).toHaveLength(0)
  })
})
