'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CatalogProduct } from './catalog-seed'

export interface StoreCartItem {
  id: string
  slug: string
  name: string
  category: string
  color: string
  size: string
  customNote?: string
  qty: number
  unitPrice: number | null
  priceDisplay: string
  currency: 'AED' | 'INR' | 'USD'
  imageUrl: string
  isSample: boolean
}

interface StoreCartState {
  items: StoreCartItem[]
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  addItem: (product: CatalogProduct, size: string, qty?: number, customNote?: string) => void
  removeItem: (id: string) => void
  updateQty: (id: string, delta: number) => void
  clearCart: () => void
}

export const useStoreCartStore = create<StoreCartState>()(
  persist(
    (set) => ({
      items: [],
      cartOpen: false,
      setCartOpen: (cartOpen) => set({ cartOpen }),

      addItem: (product, size, qty = 1, customNote?: string) =>
        set((state) => {
          const cleanSize = size || product.availableSizes[0] || '40'
          const cleanNote = customNote ? customNote.trim().slice(0, 300) : ''
          const id = cleanNote
            ? `${product.slug}::${cleanSize}::${cleanNote}`
            : `${product.slug}::${cleanSize}`
          const existing = state.items.find((x) => x.id === id)
          if (existing) {
            return {
              items: state.items.map((x) =>
                x.id === id ? { ...x, qty: Math.min(20, x.qty + qty) } : x
              ),
              cartOpen: true,
            }
          }
          return {
            items: [
              ...state.items,
              {
                id,
                slug: product.slug,
                name: product.name,
                category: product.category,
                color: product.color,
                size: cleanSize,
                customNote: cleanNote || undefined,
                qty: Math.min(20, Math.max(1, qty)),
                unitPrice: product.priceAmount,
                priceDisplay: product.priceDisplay,
                currency: product.currency,
                imageUrl: product.imageUrl,
                isSample: product.isSample,
              },
            ],
            cartOpen: true,
          }
        }),

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((x) => x.id !== id) })),

      updateQty: (id, delta) =>
        set((state) => ({
          items: state.items
            .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
            .filter((x) => x.qty > 0),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'vb_store_cart_v1',
      partialize: (state) => ({ items: state.items }),
    }
  )
)
