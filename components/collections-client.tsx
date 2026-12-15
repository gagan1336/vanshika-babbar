'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import type { CatalogProduct } from '@/lib/catalog-seed'
import { useStoreCartStore } from '@/lib/use-store-cart'
import { BlackLabelPricingModal } from '@/components/black-label-pricing-modal'

interface CollectionsClientProps {
  products: CatalogProduct[]
  initialCategory?: string
}

const FLAGSHIP_ANGLES = ['Front Detail', 'Full Silhouette', 'Tailored Back'] as const

export function CollectionsClient({
  products,
  initialCategory = 'All',
}: CollectionsClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [selectedColor, setSelectedColor] = useState<string>('All')
  const [selectedComposition, setSelectedComposition] = useState<string>('All')
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All')
  const [pricingProduct, setPricingProduct] = useState<CatalogProduct | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [flagshipImgIdx, setFlagshipImgIdx] = useState(0)
  const [flagshipSize, setFlagshipSize] = useState('40')

  const items = useStoreCartStore((s) => s.items)
  const addItem = useStoreCartStore((s) => s.addItem)
  const setCartOpen = useStoreCartStore((s) => s.setCartOpen)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const bagCount = hydrated ? items.reduce((acc, item) => acc + item.qty, 0) : 0

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  )
  const colors = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.color)))],
    [products]
  )
  const compositions = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set(products.map((p) => p.fabricComposition || p.fabricNote))
      ),
    ],
    [products]
  )
  const availabilities = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.availability)))],
    [products]
  )

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false
      if (selectedColor !== 'All' && p.color !== selectedColor) return false
      const comp = p.fabricComposition || p.fabricNote
      if (selectedComposition !== 'All' && comp !== selectedComposition) return false
      if (selectedAvailability !== 'All' && p.availability !== selectedAvailability) return false
      return true
    })
  }, [products, selectedCategory, selectedColor, selectedComposition, selectedAvailability])

  const flagshipProduct = useMemo(
    () =>
      products.find((p) => p.slug === 'charcoal-double-breasted-peak-suit') ||
      products.find((p) => !p.isSample && p.priceAmount !== null) ||
      null,
    [products]
  )

  const showFlagshipSpotlight = Boolean(
    flagshipProduct &&
      selectedCategory === 'All' &&
      selectedColor === 'All' &&
      selectedComposition === 'All' &&
      selectedAvailability === 'All'
  )

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedColor !== 'All' ||
    selectedComposition !== 'All' ||
    selectedAvailability !== 'All'

  function clearFilters() {
    setSelectedCategory('All')
    setSelectedColor('All')
    setSelectedComposition('All')
    setSelectedAvailability('All')
  }

  function handleQuickReserve(product: CatalogProduct, size = '40') {
    addItem(product, size, 1)
    setCartOpen(true)
  }

  const flagshipGallery =
    flagshipProduct && flagshipProduct.galleryImages.length > 0
      ? flagshipProduct.galleryImages
      : flagshipProduct
        ? [flagshipProduct.imageUrl]
        : []

  return (
    <section className="py-10 sm:py-12 md:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12">
        {/* Flagship Release Showcase */}
        {showFlagshipSpotlight && flagshipProduct && (
          <div className="mb-12 overflow-hidden border-2 border-[#3d2419]/25 bg-[#fdfbf8] shadow-[0_24px_60px_-34px_rgba(42,24,16,0.35)] sm:mb-14">
            <div className="grid lg:grid-cols-12">
              {/* Multi-Angle Photo Panel */}
              <div className="bg-[#f3eae0] p-3.5 sm:p-6 lg:col-span-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <Link
                    href={`/collections/${flagshipProduct.slug}`}
                    className="group relative aspect-[3/4] overflow-hidden border border-[#3d2419]/15 bg-[#efe6da] sm:col-span-9"
                  >
                    <img
                      src={flagshipGallery[flagshipImgIdx] || flagshipProduct.imageUrl}
                      alt={`${flagshipProduct.name} — ${FLAGSHIP_ANGLES[flagshipImgIdx] || 'View'}`}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    <span className="absolute left-3 top-3 border border-[#d6b680]/60 bg-[#1c100b]/95 px-2.5 py-1 text-[8.5px] font-medium uppercase tracking-[0.18em] text-[#d6b680] sm:left-3.5 sm:top-3.5 sm:px-3 sm:text-[9px] sm:tracking-[0.22em]">
                      Flagship Release · Current Mill Allocation
                    </span>
                    <span className="absolute bottom-3 right-3 bg-[#faf7f2]/92 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-[#3d2419] sm:bottom-3.5 sm:right-3.5">
                      {FLAGSHIP_ANGLES[flagshipImgIdx] || `Angle ${flagshipImgIdx + 1}`}
                    </span>
                  </Link>

                  <div className="grid grid-cols-3 gap-2.5 sm:col-span-3 sm:flex sm:flex-col sm:gap-3">
                    {flagshipGallery.map((imgSrc, idx) => {
                      const active = flagshipImgIdx === idx
                      return (
                        <button
                          key={`${imgSrc}-${idx}`}
                          type="button"
                          onClick={() => setFlagshipImgIdx(idx)}
                          aria-label={`View ${FLAGSHIP_ANGLES[idx] || `angle ${idx + 1}`}`}
                          className={`group relative aspect-[3/4] overflow-hidden border bg-[#efe6da] transition-all sm:aspect-auto sm:flex-1 ${
                            active
                              ? 'border-[#3d2419] ring-1 ring-[#3d2419]'
                              : 'border-[#dfd1c2] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={`${flagshipProduct.name} ${FLAGSHIP_ANGLES[idx] || ''}`}
                            className="h-full w-full object-cover object-top"
                          />
                          <span className="absolute inset-x-0 bottom-0 bg-[#1c100b]/78 py-1 text-center text-[8px] uppercase tracking-[0.16em] text-[#faf7f2]">
                            {FLAGSHIP_ANGLES[idx] || `View ${idx + 1}`}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Persuasive Conversion Column */}
              <div className="flex flex-col justify-between border-t border-[#dfd1c2] p-5 sm:p-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:p-10">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#a57c45]">
                    <span>Signature Commission · 6×2 Double-Breasted</span>
                    <span className="text-[#3d2419]">{flagshipProduct.availability}</span>
                  </div>

                  <Link href={`/collections/${flagshipProduct.slug}`}>
                    <h2 className="mt-3 font-serif text-3xl font-light leading-[1.1] text-[#3d2419] transition-colors hover:text-[#a57c45] sm:text-4xl">
                      {flagshipProduct.name}
                    </h2>
                  </Link>

                  <div className="mt-4 flex flex-wrap items-baseline gap-4 border-y border-[#dfd1c2] py-4">
                    <span className="font-serif text-3xl font-normal text-[#3d2419]">
                      {flagshipProduct.priceDisplay}
                    </span>
                    <span className="text-xs text-[#6d5447]">
                      Includes custom pattern drafting, full-canvas structure &amp; 2 fittings
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-[1.8] text-[#5c4337]">
                    {flagshipProduct.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-xs text-[#3d2419]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a57c45]" strokeWidth={2} />
                      <span>
                        <strong>Authority Proportion:</strong> Hand-padded peak lapels broaden the chest line while the 6×2 button placement tapers the waist cleanly.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a57c45]" strokeWidth={2} />
                      <span>
                        <strong>Crease-Resilient Drape:</strong> High-twist Super 130s virgin wool transitions smoothly from boardroom travel to formal evenings.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a57c45]" strokeWidth={2} />
                      <span>
                        <strong>Fit Guarantee:</strong> Head cutter verifies all coat and trouser measurements before cutting begins.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-7 space-y-4 border-t border-[#dfd1c2] pt-6">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6d5447] sm:tracking-[0.2em]">
                      <span>Quick Reserve Base Size</span>
                      <Link
                        href={`/collections/${flagshipProduct.slug}`}
                        className="text-[#3d2419] underline decoration-[#c19a5b] underline-offset-4 hover:text-[#a57c45]"
                      >
                        Enter Exact Measurements Instead →
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {flagshipProduct.availableSizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFlagshipSize(sz)}
                          className={`min-w-[46px] border px-3 py-2 text-xs font-medium transition-colors ${
                            flagshipSize === sz
                              ? 'border-[#3d2419] bg-[#3d2419] text-[#faf7f2]'
                              : 'border-[#dfd1c2] bg-[#faf7f2] text-[#3d2419] hover:border-[#3d2419]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => handleQuickReserve(flagshipProduct, flagshipSize)}
                      className="inline-flex items-center justify-center gap-2 border border-[#1c100b] bg-[#1c100b] px-5 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#d6b680] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Reserve Size {flagshipSize} · Buy Now</span>
                    </button>
                    <Link
                      href={`/collections/${flagshipProduct.slug}`}
                      className="inline-flex items-center justify-center gap-2 border border-[#3d2419] bg-[#faf7f2] px-5 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#3d2419] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2]"
                    >
                      <span>Customise Fit &amp; Measurements</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>

                  <p className="flex items-center gap-2 text-[11px] text-[#6d5447]">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#a57c45]" strokeWidth={1.6} />
                    <span>
                      Personal concierge confirms fabric bolt &amp; fit schedule before invoicing · Zero obligation preview.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Category Tabs */}
        <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Suit collections filter">
            {categories.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors sm:px-4 sm:tracking-[0.2em] ${
                    active
                      ? 'border-[#3d2419] bg-[#3d2419] text-[#faf7f2]'
                      : 'border-[#dfd1c2] bg-[#fdfbf8] text-[#5c4337] hover:border-[#3d2419] hover:text-[#3d2419]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center justify-center gap-2 border border-[#3d2419] bg-[#3d2419] px-5 py-2.5 text-[10px] uppercase tracking-[0.22em] text-[#faf7f2] transition-colors hover:border-[#2a1810] hover:bg-[#2a1810]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#d6b680]" strokeWidth={1.5} />
            <span>Store Bag ({bagCount})</span>
          </button>
        </div>

        {/* Fine Filter Bar */}
        <div className="mb-10 flex flex-col gap-4 border-b border-[#dfd1c2] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-[#6d5447]">
                Colour
              </label>
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="w-full border border-[#3d2419]/25 bg-[#fdfbf8] px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
              >
                {colors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-[#6d5447]">
                Fabric Composition
              </label>
              <select
                value={selectedComposition}
                onChange={(e) => setSelectedComposition(e.target.value)}
                className="w-full border border-[#3d2419]/25 bg-[#fdfbf8] px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
              >
                {compositions.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-[#6d5447]">
                Availability
              </label>
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="w-full border border-[#3d2419]/25 bg-[#fdfbf8] px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
              >
                {availabilities.map((av) => (
                  <option key={av} value={av}>
                    {av}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 lg:justify-end">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#6d5447]">
              Showing {filtered.length} of {products.length} Silhouettes
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[10px] uppercase tracking-[0.2em] text-[#a57c45] underline underline-offset-4 hover:text-[#3d2419]"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="border border-sand-line bg-[#fbf9f5] px-6 py-16 text-center">
            <p className="font-serif text-3xl text-chocolate">
              No pieces match those filters.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-espresso">
              Reset your filters to view the full house store, or commission a suit tailored exclusively around your vision.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={clearFilters}
                className="border border-chocolate bg-chocolate px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-ivory hover:border-gold-deep hover:bg-gold-deep"
              >
                View All Suits
              </button>
              <Link
                href="/appointments"
                className="border border-sand-line px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-chocolate hover:border-chocolate"
              >
                Book Private Appointment
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const altImage =
                item.galleryImages.length > 1 && item.galleryImages[1] !== item.imageUrl
                  ? item.galleryImages[1]
                  : null
              const isDirectListing = !item.isSample && item.priceAmount !== null
              return (
                <article
                  key={item.slug}
                  className={`group flex flex-col border bg-[#fdfbf8] transition-all duration-300 hover:-translate-y-0.5 ${
                    isDirectListing
                      ? 'border-[#c19a5b]/70 hover:border-[#3d2419]'
                      : 'border-[#3d2419]/20 hover:border-[#3d2419]'
                  }`}
                >
                  <Link
                    href={`/collections/${item.slug}`}
                    className="relative aspect-[3/4] overflow-hidden bg-[#f3eae0]"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      className={`h-full w-full object-cover object-top transition-all duration-700 ${
                        altImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
                      }`}
                    />
                    {altImage && (
                      <img
                        src={altImage}
                        alt={`${item.name} — alternate view`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                      />
                    )}
                    <span
                      className={`absolute right-4 top-4 border px-3 py-1 text-[9px] font-medium uppercase tracking-[0.22em] ${
                        item.isBlackLabel
                          ? 'border-[#d6b680]/60 bg-[#180d09] text-[#d6b680]'
                          : isDirectListing
                            ? 'border-[#d6b680]/60 bg-[#1c100b] text-[#d6b680]'
                            : 'border-[#c19a5b]/50 bg-[#3d2419] text-[#faf7f2]'
                      }`}
                    >
                      {item.isBlackLabel
                        ? 'Black Label'
                        : isDirectListing
                          ? 'Flagship · Made to Order'
                          : item.availability}
                    </span>
                    {item.galleryImages.length > 1 && (
                      <span className="absolute bottom-3 left-3 bg-[#1c100b]/75 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-[#faf7f2]">
                        {item.galleryImages.length} Angles
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between border-t border-[#3d2419]/10 p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.22em] text-[#a57c45]">
                        <span>{item.isBlackLabel ? 'Black Label' : item.collectionName}</span>
                        <span className="text-[#6d5447]">{item.color}</span>
                      </div>

                      <Link href={`/collections/${item.slug}`}>
                        <h2 className="mt-2 font-serif text-2xl font-normal leading-snug text-[#3d2419] transition-colors group-hover:text-[#a57c45]">
                          {item.name}
                        </h2>
                      </Link>

                      <p className="mt-1 text-[11px] text-[#6d5447]">
                        {item.fabricComposition}
                      </p>

                      {item.isBlackLabel ? (
                        <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[#3d2419]">
                          <Lock className="h-3 w-3 text-[#a57c45]" strokeWidth={1.75} />
                          <span>Price Upon Request</span>
                        </p>
                      ) : (
                        <p className="mt-2.5 flex items-baseline gap-2 text-base font-medium text-[#3d2419]">
                          <span>{item.priceDisplay}</span>
                          {item.priceAmount !== null && (
                            <span className="text-[11px] font-normal text-[#6d5447]">
                              · Fit Guarantee Included
                            </span>
                          )}
                        </p>
                      )}

                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#5c4337]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#dfd1c2] pt-4">
                      {item.isBlackLabel ? (
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setPricingProduct(item)}
                            className="inline-flex flex-1 items-center justify-between border border-[#1c100b] bg-[#1c100b] px-4 py-3 text-[11px] uppercase tracking-[0.2em] text-[#d6b680] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2]"
                          >
                            <span>Get Pricing</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <Link
                            href={`/collections/${item.slug}`}
                            className="inline-flex items-center justify-center border border-[#3d2419]/30 px-4 py-3 text-[10px] uppercase tracking-[0.18em] text-[#3d2419] transition-colors hover:border-[#3d2419]"
                          >
                            Details
                          </Link>
                        </div>
                      ) : item.priceAmount !== null ? (
                        <div className="flex items-center gap-2.5">
                          <Link
                            href={`/collections/${item.slug}`}
                            className="inline-flex flex-1 items-center justify-between border border-[#3d2419] bg-[#3d2419] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#faf7f2] transition-colors hover:bg-[#1c100b]"
                          >
                            <span>Reserve &amp; Fit</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </Link>
                          <button
                            type="button"
                            title="Quick add size 40 to store bag"
                            aria-label={`Quick add ${item.name} to bag`}
                            onClick={() => handleQuickReserve(item, '40')}
                            className="inline-flex items-center justify-center border border-[#c19a5b]/70 bg-[#faf7f2] px-3.5 py-3 text-[#3d2419] transition-colors hover:border-[#3d2419] hover:bg-[#efe6da]"
                          >
                            <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                        </div>
                      ) : (
                        <Link
                          href={`/collections/${item.slug}`}
                          className="inline-flex w-full items-center justify-between border border-[#3d2419] bg-[#3d2419] px-5 py-3 text-[11px] uppercase tracking-[0.22em] text-[#faf7f2] transition-colors hover:bg-[#2a1810]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Sparkles className="h-3.5 w-3.5 text-[#d6b680]" strokeWidth={1.5} />
                            <span>Commission This Cut</span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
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
