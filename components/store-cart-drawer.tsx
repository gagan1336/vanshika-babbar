'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { X, ShoppingBag, Minus, Plus, CheckCircle2, ArrowRight, Printer } from 'lucide-react'
import { useStoreCartStore } from '@/lib/use-store-cart'
import { openPrintableRequestDocument } from '@/lib/invoice-print'

interface StoreCartDrawerProps {
  paymentGatewayConfigured?: boolean
}

interface OrderConfirmation {
  requestId: string
  leadCode?: string | null
  status: string
  totalAmount: number
  currency: string
  hasPendingPrices: boolean
  createdAt: string
  location: 'Dubai' | 'Delhi'
  customerName: string
  customerPhone: string
  customerEmail: string
  shippingAddress: string
  notes: string
  items: Array<{
    name: string
    category: string
    size: string
    customNote?: string
    qty: number
    unitPrice: number | null
    currency: string
  }>
}

export function StoreCartDrawer(_props: StoreCartDrawerProps) {
  const pathname = usePathname()
  const { items, cartOpen, setCartOpen, updateQty, removeItem, clearCart } = useStoreCartStore()

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [location, setLocation] = useState<'Dubai' | 'Delhi'>('Dubai')
  const [shippingAddress, setShippingAddress] = useState('')
  const [discountCode, setDiscountCode] = useState('')
  const [notes, setNotes] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null)

  useEffect(() => {
    if (!cartOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cartOpen, setCartOpen])

  if (!cartOpen) return null

  const totalCount = items.reduce((acc, item) => acc + item.qty, 0)
  const hasPendingPrices = items.some((item) => item.unitPrice === null)
  const subtotal = items.reduce((acc, item) => acc + (item.unitPrice ? item.unitPrice * item.qty : 0), 0)
  const currency = items[0]?.currency || 'AED'

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0) return

    setSubmitting(true)
    setError('')

    const submittedItems = items.map((item) => ({
      name: item.name,
      category: item.category,
      size: item.size,
      customNote: item.customNote,
      qty: item.qty,
      unitPrice: item.unitPrice,
      currency: item.currency,
    }))
    const snapName = customerName.trim()
    const snapEmail = customerEmail.trim()
    const snapPhone = customerPhone.trim()
    const snapAddr = shippingAddress.trim()
    const snapNotes = notes.trim()
    const snapLoc = location

    try {
      const sp = new URLSearchParams(window.location.search)
      const res = await fetch('/api/store-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: snapName,
          customerEmail: snapEmail,
          customerPhone: snapPhone,
          location: snapLoc,
          shippingAddress: snapAddr,
          discountCode: discountCode.trim() || null,
          notes: snapNotes,
          orderSource: 'direct_store',
          sourcePage: pathname || '/collections',
          utmSource: sp.get('utm_source'),
          utmMedium: sp.get('utm_medium'),
          utmCampaign: sp.get('utm_campaign'),
          items: items.map((item) => ({
            slug: item.slug,
            size: item.size,
            customNote: item.customNote,
            qty: item.qty,
          })),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Unable to submit your request right now.')
        return
      }

      setConfirmation({
        requestId: data.requestId || data.orderCode,
        leadCode: data.leadCode || null,
        status: data.order?.paymentStatus || 'Pending Confirmation Call',
        totalAmount: data.order?.totalAmount ?? subtotal,
        currency: data.order?.currency ?? currency,
        hasPendingPrices,
        createdAt: data.order?.createdAt || new Date().toISOString(),
        location: snapLoc,
        customerName: snapName,
        customerPhone: snapPhone,
        customerEmail: snapEmail,
        shippingAddress: snapAddr,
        notes: snapNotes,
        items: submittedItems,
      })
      clearCart()
      setCustomerName('')
      setCustomerEmail('')
      setCustomerPhone('')
      setShippingAddress('')
      setDiscountCode('')
      setNotes('')
    } catch {
      setError('Network error while recording your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex justify-end bg-[#2a1810]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Store shopping bag and checkout"
      onClick={() => {
        setConfirmation(null)
        setCartOpen(false)
      }}
    >
      <div
        data-lenis-prevent
        className="flex h-full w-full max-w-[460px] flex-col border-l border-[#c19a5b]/40 bg-[#fdfbf8] text-[#3d2419] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar — Chocolate Brown Brand Anchor */}
        <div className="flex items-center justify-between border-b border-[#c19a5b]/35 bg-[#3d2419] px-4 py-4 text-[#faf7f2] sm:px-6 sm:py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-4 w-4 text-[#d6b680]" strokeWidth={1.5} />
            <div>
              <h2 className="font-serif text-xl uppercase tracking-[0.14em] text-[#faf7f2]">
                Store Bag
              </h2>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#efe6da]/75">
                {totalCount} {totalCount === 1 ? 'Piece' : 'Pieces'} · Call Confirmation &amp; Invoice
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmation(null)
              setCartOpen(false)
            }}
            aria-label="Close store bag"
            className="flex h-9 w-9 items-center justify-center border border-[#c19a5b]/50 text-[#efe6da] transition-colors hover:border-[#faf7f2] hover:text-[#faf7f2]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          {confirmation ? (
            <div className="space-y-5 border border-sand-line bg-[#f5f1ea] p-4 sm:p-6">
              <div className="flex items-center gap-3 text-gold-deep">
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
                <span className="text-[10px] font-medium uppercase tracking-[0.26em]">
                  Collection Request Registered
                </span>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#6f675c]">
                  Request ID
                </p>
                <p className="mt-1 font-serif text-2xl tracking-[0.06em] text-[#14110f]">
                  {confirmation.requestId}
                </p>
              </div>

              <div className="space-y-2 border-t border-sand-line pt-4 text-xs leading-relaxed text-[#4f483f]">
                <p>
                  <strong className="font-medium text-[#14110f]">Status:</strong>{' '}
                  {confirmation.status}
                </p>
                {confirmation.hasPendingPrices || confirmation.totalAmount === 0 ? (
                  <p>
                    Estimated pricing will be confirmed personally with you during our call before issuing your official invoice.
                  </p>
                ) : (
                  <p>
                    <strong className="font-medium text-[#14110f]">Estimated Total:</strong>{' '}
                    {confirmation.currency} {confirmation.totalAmount.toLocaleString()}
                  </p>
                )}
                <p>
                  No online payment has been collected here. Our {confirmation.location} house concierge will call you on{' '}
                  <strong className="font-medium text-[#14110f]">{confirmation.customerPhone}</strong>{' '}
                  to confirm piece availability, sizing, and share your official invoice.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openPrintableRequestDocument({
                      mode: 'receipt',
                      requestId: confirmation.requestId,
                      leadCode: confirmation.leadCode,
                      categoryLabel: 'Collection Order Request',
                      createdAt: confirmation.createdAt,
                      status: confirmation.status,
                      location: confirmation.location,
                      customerName: confirmation.customerName,
                      customerPhone: confirmation.customerPhone,
                      customerEmail: confirmation.customerEmail,
                      shippingAddress: confirmation.shippingAddress,
                      items: confirmation.items.map((it) => ({
                        title: it.name,
                        detail: it.customNote
                          ? `${it.category} · Size ${it.size} (${it.customNote})`
                          : `${it.category} · Size ${it.size}`,
                        qty: it.qty,
                        amountText:
                          it.unitPrice !== null
                            ? `${it.currency} ${(it.unitPrice * it.qty).toLocaleString()}`
                            : 'Price Pending',
                      })),
                      totalDisplay:
                        confirmation.hasPendingPrices && confirmation.totalAmount === 0
                          ? 'Pending Client Confirmation'
                          : `${confirmation.currency} ${confirmation.totalAmount.toLocaleString()}`,
                      notes: confirmation.notes,
                      hasPendingPrices: confirmation.hasPendingPrices,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 border border-[#3d2419] bg-white px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-[#3d2419] transition-colors hover:bg-[#3d2419] hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Print / Save Request Receipt</span>
                </button>
                <Link
                  href="/collections"
                  onClick={() => {
                    setConfirmation(null)
                    setCartOpen(false)
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-[#14110f] px-5 py-3 text-[11px] uppercase tracking-[0.22em] text-[#fbf9f5] transition-colors hover:bg-gold-deep"
                >
                  Continue Shopping
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-serif text-2xl text-[#14110f]">Your store bag is empty.</p>
              <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed text-[#6f675c]">
                Select any suit from the collection to add your preferred size, or arrange a private appointment for something made uniquely around you.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                <Link
                  href="/collections"
                  onClick={() => setCartOpen(false)}
                  className="inline-flex items-center justify-center gap-2 bg-[#14110f] px-6 py-3.5 text-[11px] uppercase tracking-[0.22em] text-[#fbf9f5] transition-colors hover:bg-gold-deep"
                >
                  Shop the Collection
                </Link>
                <Link
                  href="/appointments"
                  onClick={() => setCartOpen(false)}
                  className="inline-flex items-center justify-center gap-2 border border-sand-line px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-[#14110f] transition-colors hover:border-[#14110f]"
                >
                  Book a Private Appointment
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Items */}
              <div className="divide-y divide-sand-line border-b border-sand-line pb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 py-4 first:pt-0">
                    <Link
                      href={`/collections/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="h-24 w-18 shrink-0 overflow-hidden border border-sand-line bg-[#f5f1ea]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/collections/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="font-serif text-base leading-snug text-[#14110f] hover:text-gold-deep"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-[10px] uppercase tracking-[0.16em] text-[#6f675c] hover:text-[#8b2b2b]"
                          >
                            Remove
                          </button>
                        </div>

                        <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#6f675c]">
                          {item.category} · {item.color} · Size {item.size}
                        </p>
                        {item.customNote && (
                          <p className="mt-1 text-[10.5px] leading-snug text-[#8a6534]">
                            {item.customNote}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-sand-line bg-white">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center text-[#14110f] hover:bg-[#f5f1ea] sm:h-7 sm:w-7"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-medium">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center text-[#14110f] hover:bg-[#f5f1ea] sm:h-7 sm:w-7"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="text-xs font-medium text-[#14110f]">
                          {item.unitPrice !== null
                            ? `${item.currency} ${(item.unitPrice * item.qty).toLocaleString()}`
                            : 'Price Pending'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals summary */}
              <div className="space-y-2 border border-sand-line bg-[#f5f1ea] p-4">
                <div className="flex items-center justify-between text-xs text-[#6f675c]">
                  <span>Pieces in Bag</span>
                  <span>{totalCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-medium text-[#14110f]">
                  <span>Estimated Subtotal</span>
                  <span>
                    {hasPendingPrices && subtotal === 0
                      ? 'Pending Client Confirmation'
                      : `${currency} ${subtotal.toLocaleString()}`}
                  </span>
                </div>
                {hasPendingPrices && (
                  <p className="pt-1 text-[11px] leading-relaxed text-[#6f675c]">
                    One or more garments carry pending final pricing; our house confirms the exact invoice prior to payment capture.
                  </p>
                )}
              </div>

              {/* Concierge confirmation notice (no online payment) */}
              <div className="border border-gold/40 bg-gold/10 px-4 py-3 text-[11px] leading-relaxed text-[#4f483f]">
                <span>
                  <strong className="font-medium text-[#14110f]">Concierge Confirmation &amp; Invoice:</strong>{' '}
                  No online payment is taken on our website. Submitting generates a unique Request ID; our Dubai or New Delhi house specialist will call you to confirm availability, sizing, and issue your invoice.
                </span>
              </div>

              {/* Direct checkout details */}
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold-deep">
                  Delivery & Client Details
                </p>

                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+971 / +91 ..."
                      className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                      Region
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value === 'Delhi' ? 'Delhi' : 'Dubai')}
                      className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                    >
                      <option value="Dubai">Dubai, UAE</option>
                      <option value="Delhi">Delhi, India</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                      Privilege / Code
                    </label>
                    <input
                      type="text"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      placeholder="Optional code"
                      className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Street, residence, city"
                    className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6f675c]">
                    Fit or Dispatch Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Sleeve adjustment note, travel deadline, etc."
                    className="w-full border border-sand-line bg-white px-3.5 py-2.5 text-base text-[#14110f] focus:border-gold-deep focus:outline-none sm:text-sm"
                  />
                </div>

                {error && (
                  <p className="border border-red-700/30 bg-red-50 px-3.5 py-2 text-xs text-red-900">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#3d2419] px-6 py-4 text-[11px] uppercase tracking-[0.24em] text-[#faf7f2] transition-colors hover:bg-[#2a1810] disabled:opacity-60"
                >
                  {submitting ? 'Generating Request ID...' : 'Submit Order Request'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer pathway note */}
        <div className="border-t border-sand-line bg-[#f5f1ea] px-4 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] text-center sm:px-6">
          <Link
            href="/appointments"
            onClick={() => setCartOpen(false)}
            className="text-[10px] uppercase tracking-[0.2em] text-[#6f675c] transition-colors hover:text-[#14110f]"
          >
            Want a suit tailored from scratch? Book a Private Appointment
          </Link>
        </div>
      </div>
    </div>
  )
}
