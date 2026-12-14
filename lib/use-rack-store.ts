'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CurrencyCode } from './atelier-types'
import { getComponentThumb } from './rack-thumbs'
import type { RackLook } from './rack-types'

export interface StylingBagItem {
  id: string
  lookSlug: string
  lookName: string
  componentName: string
  fabric: string
  size: string
  priceInr: number
  priceAed: number
  imageUrl: string
  qty: number
}

interface RackBagStore {
  items: StylingBagItem[]
  currency: CurrencyCode
  bagOpen: boolean
  focusedLookSlug: string | null
  selectedLookSlug: string | null
  setCurrency: (c: CurrencyCode) => void
  setBagOpen: (open: boolean) => void
  setFocusedLookSlug: (slug: string | null) => void
  setSelectedLookSlug: (slug: string | null) => void
  addFullLook: (look: RackLook, sizeMap?: Record<string, string>, openBag?: boolean) => void
  addComponent: (look: RackLook, componentIndex: number, size?: string, openBag?: boolean) => void
  removeItem: (id: string) => void
  updateQty: (id: string, delta: number) => void
  updateSize: (id: string, size: string) => void
  clearBag: () => void
}

export const useRackBagStore = create<RackBagStore>()(
  persist(
    (set) => ({
      items: [],
      currency: 'INR',
      bagOpen: false,
      focusedLookSlug: null,
      selectedLookSlug: null,
      setCurrency: (currency) => set({ currency }),
      setBagOpen: (bagOpen) => set({ bagOpen }),
      setFocusedLookSlug: (focusedLookSlug) => set({ focusedLookSlug }),
      setSelectedLookSlug: (selectedLookSlug) => set({ selectedLookSlug }),

      addFullLook: (look, sizeMap = {}, openBag = false) =>
        set((state) => {
          const newItems: StylingBagItem[] = look.components
            .filter((c) => c.priceInr > 0 || c.priceAed > 0)
            .map((c) => {
              const size = sizeMap[c.sku] || c.sizes[1] || c.sizes[0] || 'Made to measure'
              return {
                id: `${look.slug}-${c.sku}-${size}`,
                lookSlug: look.slug,
                lookName: look.name,
                componentName: c.name,
                fabric: c.fabric,
                size,
                priceInr: c.priceInr,
                priceAed: c.priceAed,
                imageUrl: getComponentThumb(c.sku, `${c.role} ${c.name}`, c.imageUrl, look.slug),
                qty: 1,
              }
            })

          const merged = [...state.items]
          for (const item of newItems) {
            const idx = merged.findIndex((x) => x.id === item.id)
            if (idx >= 0) {
              merged[idx] = { ...merged[idx], qty: merged[idx].qty + 1 }
            } else {
              merged.push(item)
            }
          }
          return { items: merged, bagOpen: openBag ? true : state.bagOpen }
        }),

      addComponent: (look, componentIndex, sizeArg, openBag = false) =>
        set((state) => {
          const c = look.components[componentIndex]
          if (!c) return state
          const size = sizeArg || c.sizes[1] || c.sizes[0] || 'Made to measure'
          const id = `${look.slug}-${c.sku}-${size}`
          const existing = state.items.find((x) => x.id === id)
          if (existing) {
            return {
              items: state.items.map((x) =>
                x.id === id ? { ...x, qty: x.qty + 1 } : x
              ),
              bagOpen: openBag ? true : state.bagOpen,
            }
          }
          return {
            items: [
              ...state.items,
              {
                id,
                lookSlug: look.slug,
                lookName: look.name,
                componentName: c.name,
                fabric: c.fabric,
                size,
                priceInr: c.priceInr,
                priceAed: c.priceAed,
                imageUrl: getComponentThumb(c.sku, `${c.role} ${c.name}`, c.imageUrl, look.slug),
                qty: 1,
              },
            ],
            bagOpen: openBag ? true : state.bagOpen,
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

      updateSize: (id, size) =>
        set((state) => ({
          items: state.items.map((x) => (x.id === id ? { ...x, size } : x)),
        })),

      clearBag: () => set({ items: [] }),
    }),
    {
      name: 'vb_styling_bag_v1',
      partialize: (state) => ({
        items: state.items,
        currency: state.currency,
      }),
    }
  )
)
