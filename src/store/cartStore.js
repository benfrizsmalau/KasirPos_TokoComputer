import { create } from 'zustand'
import { calculateLineTotal, calculateTransaction } from '../domain/saleCalculator.js'

export const useCartStore = create((set, get) => ({
  items: [],        // CartItem[]
  txDiscountType: 'AMOUNT',   // 'PERCENT' | 'AMOUNT'
  txDiscountValue: 0,

  addItem: (product) => {
    const items = get().items
    const existing = items.find(i => i.productId === product.id)
    if (existing) {
      set({
        items: items.map(i =>
          i.productId === product.id
            ? { ...i, qty: i.qty + 1, lineTotal: calculateLineTotal(i.qty + 1, i.unitPrice, i.discountType, i.discountValue) }
            : i
        ),
      })
    } else {
      const newItem = {
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        qty: 1,
        unitPrice: product.sellPrice,
        discountType: 'AMOUNT',
        discountValue: 0,
        lineTotal: product.sellPrice,
      }
      set({ items: [...items, newItem] })
    }
  },

  updateItemQty: (productId, qty) => {
    if (qty <= 0) {
      get().removeItem(productId)
      return
    }
    set({
      items: get().items.map(i =>
        i.productId === productId
          ? { ...i, qty, lineTotal: calculateLineTotal(qty, i.unitPrice, i.discountType, i.discountValue) }
          : i
      ),
    })
  },

  updateItemDiscount: (productId, discountType, discountValue) => {
    set({
      items: get().items.map(i =>
        i.productId === productId
          ? { ...i, discountType, discountValue, lineTotal: calculateLineTotal(i.qty, i.unitPrice, discountType, discountValue) }
          : i
      ),
    })
  },

  removeItem: (productId) => {
    set({ items: get().items.filter(i => i.productId !== productId) })
  },

  setTxDiscount: (type, value) => {
    set({ txDiscountType: type, txDiscountValue: value })
  },

  clearCart: () => {
    set({ items: [], txDiscountType: 'AMOUNT', txDiscountValue: 0 })
  },

  getTotals: () => {
    const { items, txDiscountType, txDiscountValue } = get()
    return calculateTransaction(items, txDiscountType, txDiscountValue)
  },
}))
