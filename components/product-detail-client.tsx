'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Lock,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react'
import type { CatalogProduct } from '@/lib/catalog-seed'
import { useStoreCartStore } from '@/lib/use-store-cart'
import { BlackLabelPricingModal } from '@/components/black-label-pricing-modal'
import { WhatsAppEnquiryButton } from '@/components/whatsapp-concierge'
import {
  EMPTY_FILLED_MEASUREMENTS,
  SuitSizeChart,
  formatMeasurementSummary,
  type FilledSuitMeasurements,
} from '@/components/suit-size-chart'

interface ProductDetailClientProps {
  product: CatalogProduct
  relatedProducts: CatalogProduct[]
}

function resolveAngleLabel(src: string, idx: number, total: number): string {
  const s = src.toLowerCase()
  if (s.includes('close')) return 'Front Detail'
  if (s.includes('front')) return 'Full Silhouette'
  if (s.includes('back')) return 'Tailored Back'
  if (total === 3) {
    return ['Front Detail', 'Full Silhouette', 'Tailored Back'][idx] || `View ${idx + 1}`
  }
  return `View ${idx + 1}`
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const gallery = product.galleryImages.length > 0 ? product.galleryImages : [product.imageUrl]
  const [activeImage, setActiveImage] = useState<string>(gallery[0])
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [filledMeasurements, setFilledMeasurements] = useState<FilledSuitMeasurements>(
    EMPTY_FILLED_MEASUREMENTS
  )
  const [justAdded, setJustAdded] = useState(false)
  const [pricingOpen, setPricingOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  const addItem = useStoreCartStore((s) => s.addItem)
  const items = useStoreCartStore((s) => s.items)
  const setCartOpen = useStoreCartStore((s) => s.setCartOpen)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen])

  const isTrouserOnly = useMemo(() => {
    const nums = product.availableSizes.map((s) => Number(s)).filter((n) => !Number.isNaN(n))
    return nums.length > 0 && Math.max(...nums) <= 38 && product.availableSizes.includes('32')
  }, [product.availableSizes])

  const isShirtCategory = product.category === 'Shirts'
  const formattedFit = useMemo(
    () => formatMeasurementSummary(filledMeasurements, isTrouserOnly, isShirtCategory),
    [filledMeasurements, isTrouserOnly, isShirtCategory]
  )

  const blackLabelInitialNote = useMemo(() => {
    if (formattedFit.customNote) {
      return `Size ${formattedFit.sizeLabel} — ${formattedFit.customNote}`
    }
    return `Requested Size: ${formattedFit.sizeLabel}`
  }, [formattedFit])

  const whatsappContext = useMemo(() => {
    const fitText = formattedFit.customNote
      ? `Measurements: ${formattedFit.customNote}`
      : `Preferred size: ${formattedFit.sizeLabel}`
    return `I would like to reserve "${product.name}" (${product.priceDisplay}). ${fitText}.`
  }, [product.name, product.priceDisplay, formattedFit])

  const bagCount = hydrated ? items.reduce((acc, item) => acc + item.qty, 0) : 0

  function handleBuyNow() {
    addItem(
      product,
      formattedFit.sizeLabel,
      1,
      formattedFit.customNote || undefined
    )
    setCartOpen(true)
  }

  function handleAddToCartOnly() {
    addItem(
      product,
      formattedFit.sizeLabel,
      1,
      formattedFit.customNote || undefined
    )
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 2200)
  }

  const activeIdx = Math.max(0, gallery.indexOf(activeImage))

  return (
    <div className="bg-[#faf7f2] pb-28 pt-20 text-[#3d2419] sm:pt-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12">
        {/* Breadcrumb & Bag */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#dfd1c2] pb-4 sm:mb-8 sm:gap-4 sm:pb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#6d5447] sm:text-[11px] sm:tracking-[0.2em]"
          >
            <Link href="/collections" className="inline-flex items-center gap-1.5 text-[#3d2419] hover:text-[#a57c45]">
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              Collection
            </Link>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="font-medium text-[#3d2419]">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 border border-[#3d2419] bg-[#3d2419] px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[#faf7f2] transition-colors hover:bg-[#2a1810]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#d6b680]" strokeWidth={1.5} />
            <span>Store Bag ({bagCount})</span>
          </button>
        </div>

        {/* Main PDP Two-Column Grid */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Gallery + Craftsmanship Column */}
          <div className="space-y-6 lg:col-span-7">
            <div className="group relative aspect-[3/4] w-full overflow-hidden border-2 border-[#3d2419]/20 bg-[#f3eae0]">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="block h-full w-full text-left focus:outline-none"
                aria-label="Inspect full-screen tailoring detail"
              >
                <img
                  src={activeImage}
                  alt={`${product.name} — ${resolveAngleLabel(activeImage, activeIdx, gallery.length)}`}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </button>

              <span
                className={`pointer-events-none absolute left-3 top-3 border px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] sm:left-5 sm:top-5 sm:px-3.5 sm:py-1.5 sm:text-[10px] sm:tracking-[0.22em] ${
                  product.isBlackLabel
                    ? 'border-[#d6b680]/60 bg-[#180d09] text-[#d6b680]'
                    : 'border-[#c19a5b]/50 bg-[#1c100b]/95 text-[#d6b680]'
                }`}
              >
                {product.isBlackLabel
                  ? 'Black Label · Private Collection'
                  : !product.isSample
                    ? 'Flagship Release · Made to Order'
                    : product.availability}
              </span>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-[#dfd1c2] bg-[#faf7f2]/95 px-2.5 py-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-[#3d2419] shadow-sm transition-colors hover:border-[#3d2419] hover:bg-[#3d2419] hover:text-[#faf7f2] sm:bottom-5 sm:right-5 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[10px] sm:tracking-[0.18em]"
              >
                <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Inspect Stitch &amp; Cloth</span>
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {gallery.map((src, idx) => {
                  const active = activeImage === src
                  const label = resolveAngleLabel(src, idx, gallery.length)
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(src)}
                      className={`group relative aspect-[3/4] overflow-hidden border bg-[#f3eae0] transition-all ${
                        active
                          ? 'border-[#3d2419] ring-1 ring-[#3d2419]'
                          : 'border-[#dfd1c2] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${product.name} ${label}`}
                        className="h-full w-full object-cover object-top"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-[#1c100b]/80 py-1.5 text-center text-[9px] font-medium uppercase tracking-[0.18em] text-[#faf7f2]">
                        {label}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* Tailoring Craftsmanship Pillars */}
            <div className="grid gap-4 border border-[#dfd1c2] bg-[#fdfbf8] p-6 sm:grid-cols-3">
              <div className="space-y-1.5">
                <span className="inline-flex h-8 w-8 items-center justify-center bg-[#3d2419] text-[#d6b680]">
                  <Scissors className="h-3.5 w-3.5" strokeWidth={1.6} />
                </span>
                <p className="pt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#3d2419]">
                  Hand-Padded Structure
                </p>
                <p className="text-xs leading-relaxed text-[#6d5447]">
                  Floating chest canvas shapes smoothly around your torso over time instead of stiffening.
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex h-8 w-8 items-center justify-center bg-[#3d2419] text-[#d6b680]">
                  <Ruler className="h-3.5 w-3.5" strokeWidth={1.6} />
                </span>
                <p className="pt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#3d2419]">
                  Archived Paper Block
                </p>
                <p className="text-xs leading-relaxed text-[#6d5447]">
                  Your exact Coat &amp; Trouser measurements stay on file for effortless future commissions.
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex h-8 w-8 items-center justify-center bg-[#3d2419] text-[#d6b680]">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
                </span>
                <p className="pt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#3d2419]">
                  Zero-Risk Fit Promise
                </p>
                <p className="text-xs leading-relaxed text-[#6d5447]">
                  Head cutter reviews your measurements first; studio alterations included after delivery.
                </p>
              </div>
            </div>
          </div>

          {/* Purchase & Conversion Column */}
          <div className="lg:col-span-5">
            <div className="space-y-7 lg:sticky lg:top-24">
              {/* Header & Authority Anchor */}
              <div className="border-b border-[#dfd1c2] pb-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#a57c45]">
                    <span>{product.collectionName}</span>
                    <span className="text-[#dfd1c2]">•</span>
                    <span>{product.category}</span>
                    <span className="text-[#dfd1c2]">•</span>
                    <span className="text-[#6d5447]">{product.color}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-[#3d2419]">
                    <Award className="h-3.5 w-3.5 text-[#a57c45]" strokeWidth={1.6} />
                    <span>50+ Yr Heritage</span>
                  </span>
                </div>

                <h1 className="mt-3 font-serif text-3xl font-light leading-[1.1] text-[#3d2419] sm:text-4xl md:text-[42px]">
                  {product.name}
                </h1>

                <p className="mt-2 text-xs font-medium uppercase tracking-[0.18em] text-[#8a6534]">
                  {product.subtitle}
                </p>

                {/* Price & Value Anchor */}
                <div className="mt-5 border border-[#dfd1c2] bg-[#fdfbf8] p-4">
                  {product.isBlackLabel ? (
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#3d2419]">
                        <Lock className="h-3.5 w-3.5 text-[#a57c45]" strokeWidth={1.6} />
                        <span>Black Label · Private Allocation</span>
                      </span>
                      <span className="text-[11px] text-[#6d5447]">Price Upon Request</span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-serif text-3xl font-normal text-[#3d2419]">
                          {product.priceDisplay}
                        </span>
                        {product.priceAmount !== null && (
                          <p className="mt-1 text-[11.5px] text-[#6d5447]">
                            Inclusive of individual pattern drafting, horn buttons &amp; fit refinements
                          </p>
                        )}
                      </div>
                      {!product.isSample && (
                        <span className="border border-[#c19a5b]/60 bg-[#f3eae0] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-[#3d2419]">
                          Pattern Drafted in 48h
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <p className="mt-5 text-[14.5px] leading-[1.85] text-[#5c4337]">
                  {product.description}
                </p>
              </div>

              {/* Tailored Garment Measurements */}
              <SuitSizeChart
                availableSizes={product.availableSizes}
                category={product.category}
                measurements={filledMeasurements}
                onChangeMeasurements={setFilledMeasurements}
              />

              {/* Primary Store Purchase Actions */}
              <div className="space-y-3">
                {product.isBlackLabel ? (
                  <button
                    type="button"
                    onClick={() => setPricingOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2.5 bg-[#1c100b] px-7 py-4 text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b680] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2]"
                  >
                    <Lock className="h-4 w-4" strokeWidth={1.5} />
                    <span>Request Private Pricing &amp; Reserve</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="inline-flex w-full items-center justify-center gap-2.5 bg-[#1c100b] px-7 py-4 text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b680] shadow-lg transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2]"
                    >
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                      <span>
                        Reserve &amp; Proceed to Order
                        {product.priceAmount !== null ? ` · ${product.priceDisplay}` : ''}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>

                    <button
                      type="button"
                      onClick={handleAddToCartOnly}
                      className="inline-flex w-full items-center justify-center gap-2 border border-[#3d2419] bg-[#fdfbf8] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#3d2419] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2]"
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-4 w-4 text-[#a57c45]" strokeWidth={1.75} />
                          <span>Added to Store Bag — Continue Browsing</span>
                        </>
                      ) : (
                        <span>Add to Bag &amp; Continue Shopping</span>
                      )}
                    </button>
                  </>
                )}

                <WhatsAppEnquiryButton
                  label="Order or Ask Our Cutter via WhatsApp"
                  productName={product.name}
                  productSlug={product.slug}
                  context={whatsappContext}
                  location="Dubai"
                  variant="outline"
                  className="w-full justify-center py-3.5 text-[11px]"
                />

                {product.customizable && (
                  <Link
                    href="/design"
                    className="inline-flex w-full items-center justify-center gap-2 border border-[#dfd1c2] px-6 py-3 text-[10px] uppercase tracking-[0.22em] text-[#5c4337] transition-colors hover:border-[#3d2419] hover:text-[#3d2419]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#a57c45]" strokeWidth={1.5} />
                    <span>Design &amp; Customise Cloths in 3D Studio</span>
                  </Link>
                )}
              </div>

              {/* Risk-Reversal Concierge Assurance */}
              <div className="border border-[#c19a5b]/45 bg-[#f3eae0] p-4 text-xs leading-relaxed text-[#3d2419]">
                <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#8a6534]">
                  <ShieldCheck className="h-4 w-4 text-[#8a6534]" strokeWidth={1.6} />
                  <span>Protected Reservation · Zero Payment Collected Online</span>
                </p>
                <p className="mt-1.5 text-[#5c4337]">
                  Reserving records your measurements and holds cloth from our current mill allocation. Our Dubai or New Delhi concierge calls within 24 hours to verify every measurement before cutting begins.
                </p>
              </div>

              {/* Provenance, Delivery & Alterations */}
              <div className="divide-y divide-[#dfd1c2] border-y border-[#dfd1c2] bg-[#fdfbf8] px-5">
                <div className="py-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#a57c45]">
                    Fabric Composition &amp; Mill Provenance
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5c4337]">
                    {product.fabricComposition} · {product.fabricNote}
                  </p>
                </div>
                <div className="py-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#a57c45]">
                    Architecture &amp; Tailoring Execution
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5c4337]">
                    {product.subtitle} — {product.category} in {product.color}, built with structured canvas balance and clean drape.
                  </p>
                </div>
                <div className="py-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#a57c45]">
                    Delivery &amp; Fittings
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5c4337]">
                    {product.deliveryNote}
                  </p>
                </div>
                <div className="py-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#a57c45]">
                    Alterations &amp; Fit Assurance
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5c4337]">
                    {product.returnNote}
                  </p>
                </div>
              </div>

              {/* Distinct Path B Invitation */}
              <div className="border border-[#c19a5b]/40 bg-[#331e15] p-6 text-[#faf7f2]">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#d6b680]">
                  Private Salon Service
                </p>
                <p className="mt-2 font-serif text-xl text-[#faf7f2]">
                  Prefer an in-person cloth viewing across Dubai or New Delhi?
                </p>
                <Link
                  href="/appointments"
                  className="mt-4 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#d6b680] underline decoration-[#d6b680]/60 underline-offset-4 transition-colors hover:text-[#faf7f2]"
                >
                  Book a Private Appointment →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 border-t border-[#dfd1c2] pt-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3 sm:mb-10 sm:gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#a57c45]">
                  Complete the Wardrobe
                </p>
                <h2 className="mt-2 font-serif text-3xl font-light text-[#3d2419] md:text-4xl">
                  Pair With Other House Silhouettes
                </h2>
              </div>
              <Link
                href="/collections"
                className="shrink-0 text-[11px] uppercase tracking-[0.22em] text-[#3d2419] underline decoration-[#c19a5b] underline-offset-4 hover:text-[#a57c45]"
              >
                View All Suits
              </Link>
            </div>

            <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/collections/${rel.slug}`}
                  className="group border border-[#dfd1c2] bg-[#fdfbf8] transition-colors hover:border-[#3d2419]"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#f3eae0]">
                    <img
                      src={rel.imageUrl}
                      alt={rel.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#a57c45]">
                      {rel.collectionName}
                    </p>
                    <h3 className="mt-1.5 font-serif text-xl text-[#3d2419] group-hover:text-[#a57c45]">
                      {rel.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#3d2419]">
                      {rel.isBlackLabel ? 'Black Label · Get Pricing' : rel.priceDisplay}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Conversion Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[#c19a5b]/50 bg-[#1c100b] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[#faf7f2] shadow-2xl md:hidden">
        <div className="min-w-0">
          <p className="truncate font-serif text-sm text-[#faf7f2]">{product.name}</p>
          <p className="text-xs font-medium text-[#d6b680]">
            {product.isBlackLabel ? 'Private Pricing' : product.priceDisplay}
          </p>
        </div>
        {product.isBlackLabel ? (
          <button
            type="button"
            onClick={() => setPricingOpen(true)}
            className="shrink-0 bg-[#d6b680] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#1c100b]"
          >
            Get Pricing
          </button>
        ) : (
          <button
            type="button"
            onClick={handleBuyNow}
            className="shrink-0 bg-[#d6b680] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#1c100b]"
          >
            Reserve Now
          </button>
        )}
      </div>

      {/* Detail Zoom Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inspect suit tailoring detail"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#180d09]/92 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close zoom preview"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-[#1c100b]/85 text-[#faf7f2] hover:bg-[#d6b680] hover:text-[#1c100b]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={activeImage}
              alt={product.name}
              className="max-h-[75dvh] max-w-full border border-[#d6b680]/30 object-contain"
            />
            {gallery.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2">
                {gallery.map((src, idx) => (
                  <button
                    key={`lb-${src}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(src)}
                    className={`border px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                      activeImage === src
                        ? 'border-[#d6b680] bg-[#d6b680] text-[#1c100b]'
                        : 'border-[#faf7f2]/25 bg-[#1c100b] text-[#faf7f2]'
                    }`}
                  >
                    {resolveAngleLabel(src, idx, gallery.length)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <BlackLabelPricingModal
        product={pricingOpen ? product : null}
        initialSizeNote={blackLabelInitialNote}
        onClose={() => setPricingOpen(false)}
      />
    </div>
  )
}
