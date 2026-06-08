import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { InvoicePrintPage } from '../../pages/invoice/InvoicePrintPage.jsx'
import { ShiftReportPrintPage } from '../../pages/invoice/ShiftReportPrintPage.jsx'
import globalCss from '../../index.css?raw'

describe('invoice print pages', () => {
  beforeEach(() => {
    vi.spyOn(window, 'print').mockImplementation(() => {})
    sessionStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    sessionStorage.clear()
  })

  it('renders flat invoice data from sessionStorage', () => {
    sessionStorage.setItem('invoiceData', JSON.stringify({
      storeName: 'DUNIA KOMPUTER',
      storeAddress: 'JLN.RAYA ABEPURA',
      receiptNumber: 'DK-26-06-00001',
      dateStr: '08-06-2026',
      timeStr: '10:00:00',
      cashierName: 'KASIR',
      shiftType: 'PAGI',
      items: [{ no: 1, productName: 'Mouse Wireless', qty: '1 Unit', unitPrice: '150,000', discDisplay: '', lineTotal: '150,000' }],
      subtotal: '150,000',
      discountTotal: '0',
      grandTotal: '150,000',
      paidAmount: '200,000',
      changeAmount: '50,000',
      paymentMethod: 'TUNAI',
      footerLine1: 'TERIMA KASIH',
      footerNote1: 'Barang tidak dapat ditukar',
      footerNote2: 'Simpan nota ini',
    }))

    render(<InvoicePrintPage />)

    expect(screen.getByText('DUNIA KOMPUTER')).toBeInTheDocument()
    expect(screen.getByText(/DK-26-06-00001/)).toBeInTheDocument()
    expect(screen.getByText('Mouse Wireless')).toBeInTheDocument()
    expect(screen.getByText(/Kembali/)).toBeInTheDocument()
  })

  it('keeps the React print page visible in browser print preview', () => {
    sessionStorage.setItem('invoiceData', JSON.stringify({
      storeName: 'DUNIA KOMPUTER',
      storeAddress: 'JLN.RAYA ABEPURA',
      receiptNumber: 'DK-26-06-00001',
      dateStr: '08-06-2026',
      timeStr: '10:00:00',
      cashierName: 'KASIR',
      shiftType: 'PAGI',
      items: [],
      subtotal: '0',
      discountTotal: '0',
      grandTotal: '0',
      paidAmount: '0',
      changeAmount: '0',
      paymentMethod: 'TUNAI',
      footerLine1: 'TERIMA KASIH',
      footerNote1: 'Barang tidak dapat ditukar',
      footerNote2: 'Simpan nota ini',
    }))

    render(<InvoicePrintPage />)

    const pagePrintCss = document.querySelector('#print-target style')?.textContent ?? ''
    expect(globalCss).not.toContain('body > #root { display: none')
    expect(pagePrintCss).not.toContain('body > * { display: none')
  })

  it('renders shift report data from shift, sales, and settings payload', () => {
    sessionStorage.setItem('shiftReportData', JSON.stringify({
      shift: {
        shiftType: 'PAGI',
        cashierName: 'KASIR',
        openedAt: '2026-06-08T08:00:00.000Z',
        closedAt: '2026-06-08T12:00:00.000Z',
      },
      sales: [
        { status: 'PAID', receiptNumber: 'DK-26-06-00001', grandTotal: 150000, discountTotal: 0, paymentMethod: 'TUNAI' },
      ],
      settings: { storeName: 'DUNIA KOMPUTER', storeAddress: 'JLN.RAYA ABEPURA' },
    }))

    render(<ShiftReportPrintPage />)

    expect(screen.getByText('LAPORAN SHIFT')).toBeInTheDocument()
    expect(screen.getByText(/Shift/)).toHaveTextContent('PAGI')
    expect(screen.getByText('DK-26-06-00001')).toBeInTheDocument()
    expect(screen.getAllByText(/150,000/).length).toBeGreaterThan(0)
    expect(document.querySelector('#print-target style')?.textContent ?? '').not.toContain('body > * { display: none')
  })
})
