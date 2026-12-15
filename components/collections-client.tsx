'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Lock,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import type { CatalogProduct } from '@/lib/catalog-seed'
import { useStoreCartStore } from '@/lib/use-store-cart'
import { BlackLabelPricingModal } from '@/components/black-label-pricing-modal'

interface CollectionsClientProps {
  products: CatalogProduct[]
  initialCategory?: string
}

type SortMode = 'curated' | 'price-desc' | 'price-asc'

export function CollectionsClient({
  products,
  initialCategory = 'All',
}: CollectionsClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [selectedColor, setSelectedColor] = useState<string>('All')
  const [selectedComposition, setSelectedComposition] = useState<string>('All')
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All')
  const [sortMode, setSortMode] = useState<SortMode>('curated')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [cardAngleMap, setCardAngleMap] = useState<Record<string, number>>({})
  const [pricingProduct, setPricingProduct] = useState<CatalogProduct | null>(null)
  const [hydrated, setHydrated] = useState(false)

  const items = useStoreCartStore((s) => s.items)
  const addItem = useStoreCartStore((s) => s.addItem)
  const setCartOpen = useStoreCartStore((s) => s.setCartOpen)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    setSelectedCategory(initialCategory)
  }, [initialCategory])

  const bagCount = hydrated ? items.reduce((acc, item) => acc + item.qty, 0) : 0

  const categories = useMemo(() => {
    const preferredOrder = [
      'Sports Jackets',
      'Single Breasted',
      'Double Breasted',
      'Shirts',
      'Tailored Trousers',
    ]
    const unique = Array.from(new Set(products.map((p) => p.category)))
    unique.sort((a, b) => {
      const ia = preferredOrder.indexOf(a)
      const ib = preferredOrder.indexOf(b)
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return a.localeCompare(b)
    })
    return ['All', ...unique]
  }, [products])
  const colors = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.color)))],
    [products]
  )
  const compositions = useMemo(
    () => [
      'All',
      ...Array.from(new Set(products.map((p) => p.fabricComposition || p.fabricNote))),
    ],
    [products]
  )
  const availabilities = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.availability)))],
    [products]
  )

  const fineFilterCount =
    (selectedColor !== 'All' ? 1 : 0) +
    (selectedComposition !== 'All' ? 1 : 0) +
    (selectedAvailability !== 'All' ? 1 : 0)

  const hasActiveFilters = selectedCategory !== 'All' || fineFilterCount > 0

  const filtered = useMemo(() => {
    const base = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false
      if (selectedColor !== 'All' && p.color !== selectedColor) return false
      const comp = p.fabricComposition || p.fabricNote
      if (selectedComposition !== 'All' && comp !== selectedComposition) return false
      if (selectedAvailability !== 'All' && p.availability !== selectedAvailability) return false
      return true
    })

    if (sortMode === 'curated') return base

    return [...base].sort((a, b) => {
      const pa = a.priceAmount ?? (a.isBlackLabel ? 999999 : 0)
      const pb = b.priceAmount ?? (b.isBlackLabel ? 999999 : 0)
      return sortMode === 'price-desc' ? pb - pa : pa - pb
    })
  }, [
    products,
    selectedCategory,
    selectedColor,
    selectedComposition,
    selectedAvailability,
    sortMode,
  ])

  function clearFilters() {
    setSelectedCategory('All')
    setSelectedColor('All')
    setSelectedComposition('All')
    setSelectedAvailability('All')
    setSortMode('curated')
  }

  function handleQuickReserve(product: CatalogProduct, size = '40') {
    addItem(product, size, 1)
    setCartOpen(true)
  }

  return (
    <section className="py-6 sm:py-8 md:py-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        {/* Compact Unified Storefront Toolbar */}
        <div className="mb-6 space-y-3 border-b border-[#dfd1c2] pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Tabs — Scrollable on Phone, Clean Wrap on Desktop */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0"
              role="tablist"
              aria-label="Suit collections filter"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat
                const count =
                  cat === 'All'
                    ? products.length
                    : products.filter((p) => p.category === cat).length
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors sm:px-3.5 sm:py-2 ${
                      active
                        ? 'border-[#3d2419] bg-[#3d2419] text-[#faf7f2]'
                        : 'border-[#dfd1c2] bg-[#fdfbf8] text-[#5c4337] hover:border-[#3d2419] hover:text-[#3d2419]'
                    }`}
                  >
                    {cat} <span className="opacity-65">({count})</span>
                  </button>
                )
              })}
            </div>

            {/* Right Controls: Sort, Filter Drawer Toggle, Bag */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <div className="flex items-center gap-2">
                <label htmlFor="store-sort" className="sr-only">
                  Sort silhouettes
                </label>
                <select
                  id="store-sort"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="border border-[#dfd1c2] bg-[#fdfbf8] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                >
                  <option value="curated">Sort: Curated</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="price-asc">Price: Low to High</option>
                </select>

                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  className={`inline-flex items-center gap-1.5 border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    filtersOpen || fineFilterCount > 0
                      ? 'border-[#3d2419] bg-[#efe6da] text-[#3d2419]'
                      : 'border-[#dfd1c2] bg-[#fdfbf8] text-[#5c4337] hover:border-[#3d2419]'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" strokeWidth={1.6} />
                  <span>Filter{fineFilterCount > 0 ? ` (${fineFilterCount})` : ''}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 border border-[#3d2419] bg-[#3d2419] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#faf7f2] transition-colors hover:bg-[#1c100b]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#d6b680]" strokeWidth={1.6} />
                <span>Bag ({bagCount})</span>
              </button>
            </div>
          </div>

          {/* Expandable Fine Filter Bar */}
          {filtersOpen && (
            <div className="grid gap-3 border border-[#dfd1c2] bg-[#fdfbf8] p-3.5 sm:grid-cols-4 sm:items-end">
              <div>
                <label className="mb-1 block text-[9.5px] uppercase tracking-[0.2em] text-[#6d5447]">
                  Colour
                </label>
                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-full border border-[#dfd1c2] bg-white px-3 py-2 text-xs text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                >
                  {colors.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[9.5px] uppercase tracking-[0.2em] text-[#6d5447]">
                  Fabric Composition
                </label>
                <select
                  value={selectedComposition}
                  onChange={(e) => setSelectedComposition(e.target.value)}
                  className="w-full border border-[#dfd1c2] bg-white px-3 py-2 text-xs text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                >
                  {compositions.map((comp) => (
                    <option key={comp} value={comp}>
                      {comp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[9.5px] uppercase tracking-[0.2em] text-[#6d5447]">
                  Availability
                </label>
                <select
                  value={selectedAvailability}
                  onChange={(e) => setSelectedAvailability(e.target.value)}
                  className="w-full border border-[#dfd1c2] bg-white px-3 py-2 text-xs text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                >
                  {availabilities.map((av) => (
                    <option key={av} value={av}>
                      {av}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 sm:justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="border border-[#dfd1c2] bg-[#f3eae0] px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#3d2419] hover:border-[#3d2419]"
                >
                  Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Close filters"
                  className="border border-[#dfd1c2] p-2 text-[#6d5447] hover:text-[#3d2419]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Subtle Status & Risk-Reversal Micro-Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#6d5447]">
            <span>
              Showing <strong className="font-medium text-[#3d2419]">{filtered.length}</strong> of{' '}
              {products.length} Silhouettes ·{' '}
              <span className="text-[#8a6534]">
                No online charge today — concierge verifies measurements first
              </span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#a57c45] underline underline-offset-4 hover:text-[#3d2419]"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Full-View Boutique Catalog Grid */}
        {filtered.length === 0 ? (
          <div className="border border-[#dfd1c2] bg-[#fbf9f5] px-6 py-14 text-center">
            <p className="font-serif text-2xl text-[#3d2419] sm:text-3xl">
              No pieces match those filters.
            </p>
            <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-[#5c4337] sm:text-sm">
              Reset your filters to browse the full house collection, or configure a custom silhouette from scratch.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="border border-[#3d2419] bg-[#3d2419] px-6 py-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#faf7f2] hover:bg-[#1c100b]"
              >
                View All Silhouettes
              </button>
              <Link
                href="/design"
                className="border border-[#dfd1c2] px-6 py-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#3d2419] hover:border-[#3d2419]"
              >
                Open Custom Studio
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 xl:gap-6">
            {filtered.map((item) => {
              const gallery =
                item.galleryImages.length > 0 ? item.galleryImages : [item.imageUrl]
              const activeAngle = cardAngleMap[item.slug] ?? 0
              const primarySrc = gallery[activeAngle] || item.imageUrl
              const hoverAlt =
                gallery.length > 1 && activeAngle === 0 ? gallery[1] : null
              const isDirectListing = !item.isSample && item.priceAmount !== null

              return (
                <article
                  key={item.slug}
                  className={`group flex flex-col border bg-[#fdfbf8] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-26px_rgba(42,24,16,0.4)] ${
                    isDirectListing
                      ? 'border-[#c19a5b] ring-1 ring-[#c19a5b]/25'
                      : 'border-[#dfd1c2] hover:border-[#3d2419]'
                  }`}
                >
                  {/* Visual Window with Multi-Angle Dots */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#f3eae0]">
                    <Link href={`/collections/${item.slug}`} className="block h-full w-full">
                      <img
                        src={primarySrc}
                        alt={item.name}
                        loading="lazy"
                        className={`h-full w-full object-cover object-top transition-all duration-700 ${
                          hoverAlt ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
                        }`}
                      />
                      {hoverAlt && (
                        <img
                          src={hoverAlt}
                          alt={`${item.name} — alternate view`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                        />
                      )}
                    </Link>

                    {/* Top Badge */}
                    <span
                      className={`pointer-events-none absolute left-2 top-2 border px-2 py-0.5 text-[8px] font-medium uppercase tracking-[0.14em] sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-[0.18em] ${
                        item.isBlackLabel
                          ? 'border-[#d6b680]/60 bg-[#180d09] text-[#d6b680]'
                          : isDirectListing
                            ? 'border-[#d6b680]/60 bg-[#1c100b] text-[#d6b680]'
                            : 'border-[#c19a5b]/40 bg-[#3d2419]/90 text-[#faf7f2]'
                      }`}
                    >
                      {item.isBlackLabel
                        ? 'Black Label'
                        : isDirectListing
                          ? 'New · Flagship'
                          : 'Made to Order'}
                    </span>

                    {/* Interactive Angle Switcher Dots for Multi-Photo Listings */}
                    {gallery.length > 1 && (
                      <div
                        className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1 sm:bottom-3 sm:left-3 sm:right-3"
                        aria-label={`${item.name} photo angles`}
                      >
                        <div className="inline-flex items-center gap-1 rounded-full bg-[#1c100b]/75 px-2 py-1 backdrop-blur-xs">
                          {gallery.map((_, idx) => (
                            <button
                              key={`${item.slug}-angle-${idx}`}
                              type="button"
                              onClick={(e) => {
                                e.preventDefault()
                                setCardAngleMap((prev) => ({
                                  ...prev,
                                  [item.slug]: idx,
                                }))
                              }}
                              aria-label={`View angle ${idx + 1} of ${item.name}`}
                              className={`h-1.5 rounded-full transition-all ${
                                activeAngle === idx
                                  ? 'w-4 bg-[#d6b680]'
                                  : 'w-1.5 bg-[#faf7f2]/55 hover:bg-[#faf7f2]'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="hidden rounded bg-[#1c100b]/70 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.14em] text-[#faf7f2] sm:inline-block">
                          {gallery.length} Views
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Details — Scannable & Conversion-Focused */}
                  <div className="flex flex-1 flex-col justify-between border-t border-[#dfd1c2]/70 p-3 sm:p-4">
                    <div>
                      <div className="flex items-center justify-between gap-1 text-[8.5px] uppercase tracking-[0.14em] text-[#a57c45] sm:text-[9.5px] sm:tracking-[0.18em]">
                        <span className="truncate">{item.category}</span>
                        <span className="shrink-0 text-[#6d5447]">{item.color}</span>
                      </div>

                      <Link href={`/collections/${item.slug}`}>
                        <h2 className="mt-1 line-clamp-2 font-serif text-[15px] font-normal leading-snug text-[#3d2419] transition-colors group-hover:text-[#a57c45] sm:mt-1.5 sm:text-lg">
                          {item.name}
                        </h2>
                      </Link>

                      <p className="mt-0.5 truncate text-[10px] text-[#6d5447] sm:text-[11px]">
                        {item.fabricComposition}
                      </p>

                      {/* Price Anchor & Value Frame */}
                      {item.isBlackLabel ? (
                        <div className="mt-2 sm:mt-2.5">
                          <p className="inline-flex items-center gap-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#3d2419] sm:text-xs">
                            <Lock className="h-3 w-3 shrink-0 text-[#a57c45]" strokeWidth={1.75} />
                            <span>Price Upon Request</span>
                          </p>
                          <p className="mt-0.5 hidden text-[10px] text-[#6d5447] sm:block">
                            Private mill cloth · Quote within 24h
                          </p>
                        </div>
                      ) : item.priceAmount !== null ? (
                        <div className="mt-2 sm:mt-2.5">
                          <p className="font-serif text-base font-medium leading-none text-[#3d2419] sm:text-lg">
                            {item.priceDisplay}
                          </p>
                          <p className="mt-1 hidden items-center gap-1 text-[10px] text-[#6d5447] sm:flex">
                            <ShieldCheck className="h-3 w-3 shrink-0 text-[#a57c45]" strokeWidth={1.6} />
                            <span>Custom cut &amp; 2 fittings included</span>
                          </p>
                        </div>
                      ) : (
                        <div className="mt-2 sm:mt-2.5">
                          <p className="text-[11px] font-medium text-[#3d2419] sm:text-xs">
                            Tailored Around You
                          </p>
                          <p className="mt-0.5 hidden text-[10px] text-[#6d5447] sm:block">
                            Pattern drafted to exact fit
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Focused Action Row */}
                    <div className="mt-3 border-t border-[#dfd1c2]/80 pt-2.5 sm:mt-4 sm:pt-3">
                      {item.isBlackLabel ? (
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => setPricingProduct(item)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[#1c100b] bg-[#1c100b] px-2.5 py-2 text-[9px] font-medium uppercase tracking-[0.14em] text-[#d6b680] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2] sm:justify-between sm:px-3.5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.18em]"
                          >
                            <span>Get Pricing</span>
                            <ArrowRight className="hidden h-3 w-3 sm:block" strokeWidth={1.5} />
                          </button>
                          <Link
                            href={`/collections/${item.slug}`}
                            className="hidden border border-[#dfd1c2] px-3 py-2.5 text-[10px] uppercase tracking-[0.14em] text-[#3d2419] hover:border-[#3d2419] sm:inline-flex"
                          >
                            View
                          </Link>
                        </div>
                      ) : isDirectListing ? (
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <Link
                            href={`/collections/${item.slug}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[#3d2419] bg-[#3d2419] px-2.5 py-2 text-[9px] font-medium uppercase tracking-[0.14em] text-[#faf7f2] transition-colors hover:bg-[#1c100b] sm:justify-between sm:px-3.5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.18em]"
                          >
                            <span>Reserve &amp; Fit</span>
                            <ArrowRight className="hidden h-3 w-3 sm:block" strokeWidth={1.5} />
                          </Link>
                          <button
                            type="button"
                            title="Quick add size 40 to store bag"
                            aria-label={`Quick add ${item.name} to bag`}
                            onClick={() => handleQuickReserve(item, '40')}
                            className="inline-flex shrink-0 items-center justify-center border border-[#c19a5b]/70 bg-[#faf7f2] px-2.5 py-2 text-[#3d2419] transition-colors hover:border-[#3d2419] hover:bg-[#efe6da] sm:px-3 sm:py-2.5"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
                          </button>
                        </div>
                      ) : (
                        <Link
                          href={`/collections/${item.slug}`}
                          className="inline-flex w-full items-center justify-center gap-1.5 border border-[#3d2419] bg-[#fdfbf8] px-2.5 py-2 text-[9px] font-medium uppercase tracking-[0.14em] text-[#3d2419] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2] sm:justify-between sm:px-3.5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.18em]"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="hidden h-3 w-3 text-[#a57c45] sm:block" strokeWidth={1.5} />
                            <span>Explore &amp; Order</span>
                          </span>
                          <ArrowRight className="hidden h-3 w-3 sm:block" strokeWidth={1.5} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <BlackLabelPricingModal
        product={pricingProduct}
        onClose={() => setPricingProduct(null)}
      />
    </section>
  )
}
