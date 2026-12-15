'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { getComponentThumb } from '@/lib/rack-thumbs'
import type { RackLook } from '@/lib/rack-types'
import { useRackBagStore } from '@/lib/use-rack-store'
import { getStoredAttribution } from '@/components/utm-tracker'

export function StylingBagModal({
  looks,
  onTrackEvent,
  onShortlistCopied,
}: {
  looks: RackLook[]
  onTrackEvent?: (event: string, slug?: string) => void
  onShortlistCopied?: () => void
}) {
  const {
    items,
    currency,
    bagOpen,
    setCurrency,
    setBagOpen,
    removeItem,
    updateQty,
    clearBag,
  } = useRackBagStore()

  const [checkoutMode, setCheckoutMode] = useState(false)
  const [city, setCity] = useState<'Dubai' | 'Delhi'>('Dubai')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!bagOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBagOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bagOpen, setBagOpen])

  if (!bagOpen) return null

  const formatMoney = (inr: number, aed: number) =>
    currency === 'INR'
      ? `₹${Math.round(inr).toLocaleString('en-IN')}`
      : `AED ${Math.round(aed).toLocaleString('en-US')}`

  const totalInr = items.reduce((sum, item) => sum + item.priceInr * item.qty, 0)
  const totalAed = items.reduce((sum, item) => sum + item.priceAed * item.qty, 0)

  const handleDownloadShortlist = () => {
    onTrackEvent?.('shortlist_downloaded', items[0]?.lookSlug)
    const lines = items.map(
      (item) =>
        `${item.componentName} (${item.lookName}) · Size ${item.size} · Quantity ${item.qty} · ${formatMoney(item.priceInr * item.qty, item.priceAed * item.qty)}`
    )
    const doc = [
      'VANSHIKA BABBAR — STYLING SHORTLIST',
      'Reference prices; no payment or order has been placed.',
      '',
      ...lines,
      '',
      `Reference subtotal: ${formatMoney(totalInr, totalAed)}`,
    ].join('\n\n')

    try {
      const blob = new Blob([doc], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'vanshika-babbar-shortlist.txt'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      /* fallback copy below */
    }

    try {
      navigator.clipboard
        ?.writeText(doc)
        .then(() => onShortlistCopied?.())
        .catch(() => undefined)
    } catch {
      /* ignore */
    }
  }

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim()) {
      setErrorMsg('Please enter your name and email.')
      return
    }
    setSubmitting(true)
    setErrorMsg(null)
    try {
      const summary = items
        .map(
          (item) =>
            `${item.componentName} (${item.lookName}) · Size ${item.size} × ${item.qty}`
        )
        .join(' | ')
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'appointment',
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city,
          preferredDate: 'Bespoke Shortlist Order',
          serviceInterest: `Styling Bag Request · ${items[0]?.lookName || 'Look'}`,
          notes: `Shortlist (${formatMoney(totalInr, totalAed)}): ${summary}${
            notes ? ` — Client note: ${notes}` : ''
          }`,
          attribution: getStoredAttribution(),
        }),
      })
      if (!res.ok) throw new Error('Unable to register request')
      const data = (await res.json()) as { id?: number }
      setSubmittedRef(`VB-BAG-${data.id ?? Date.now().toString().slice(-4)}`)
      clearBag()
    } catch {
      setErrorMsg('Unable to submit right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#00000055] p-4 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-label="Your styling bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) setBagOpen(false)
      }}
    >
      <div className="max-h-[90dvh] w-[min(560px,100vw-24px)] overflow-y-auto border border-[#d9d2c6] bg-[#fbf9f5] p-4 text-[#14110f] shadow-2xl sm:p-7">
        {/* Heading */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 font-serif text-2xl font-medium leading-none text-[#14110f] sm:text-[28px]">
            Your styling bag
          </h2>

          <div className="flex items-center gap-2">
            <div className="inline-flex border border-[#d6cfc3] bg-[#f5f1ea]">
              {(['INR', 'AED'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`cursor-pointer border-0 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${
                    currency === curr
                      ? 'bg-[#14110f] text-[#fbf9f5]'
                      : 'bg-transparent text-[#6f675c] hover:text-[#14110f]'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBagOpen(false)}
              aria-label="Close styling bag"
              className="grid h-11 w-11 cursor-pointer place-items-center border-0 bg-transparent text-[#14110f] hover:text-[#a88a4e]"
            >
              <X size={20} strokeWidth={1.3} />
            </button>
          </div>
        </div>

        <p className="mt-3 text-[12px] leading-[1.5] text-[#6f675c]">
          A local outfit shortlist. No payment or order is collected here. Share it with the
          atelier to book a fitting.
        </p>

        {/* Body */}
        {submittedRef ? (
          <div className="mt-6 border border-[#d6cfc3] bg-[#f5f1ea] p-6 text-center">
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#a88a4e]">
              Shortlist Registered · {submittedRef}
            </span>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#14110f]">
              Your bespoke shortlist has been sent to our cutters.
            </h3>
            <p className="mt-2 text-[12px] leading-relaxed text-[#6f675c]">
              Our {city} concierge will reach out shortly with mill swatches and fitting
              times.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null)
                setCheckoutMode(false)
                setBagOpen(false)
              }}
              className="mt-5 cursor-pointer border-0 bg-[#14110f] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#fbf9f5] hover:bg-[#a88a4e]"
            >
              Return to Runway
            </button>
          </div>
        ) : checkoutMode ? (
          <form onSubmit={handleCheckoutSubmit} className="mt-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#d6cfc3] pb-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#8a7a5a]">
                Reserve Piece &amp; Swatch Concierge
              </span>
              <button
                type="button"
                onClick={() => setCheckoutMode(false)}
                className="cursor-pointer border-0 bg-transparent text-[10px] uppercase tracking-[0.14em] text-[#14110f] underline"
              >
                Back to shortlist
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['Dubai', 'Delhi'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCity(c)}
                  className={`cursor-pointer border py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] ${
                    city === c
                      ? 'border-[#14110f] bg-[#14110f] text-[#fbf9f5]'
                      : 'border-[#d6cfc3] bg-[#f5f1ea] text-[#6f675c]'
                  }`}
                >
                  {c} Atelier
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name *"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full border border-[#d6cfc3] bg-white px-3.5 py-2.5 text-[12px] text-[#14110f] placeholder:text-[#6f675c] focus:border-[#14110f] focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email Address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-[#d6cfc3] bg-white px-3.5 py-2.5 text-[12px] text-[#14110f] placeholder:text-[#6f675c] focus:border-[#14110f] focus:outline-none"
              />
            </div>

            <input
              type="tel"
              placeholder="Phone / WhatsApp (Optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-[#d6cfc3] bg-white px-3.5 py-2.5 text-[12px] text-[#14110f] placeholder:text-[#6f675c] focus:border-[#14110f] focus:outline-none"
            />

            <textarea
              rows={2}
              placeholder="Measurement notes, cloth preference, or fitting date..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-[#d6cfc3] bg-white px-3.5 py-2.5 text-[12px] text-[#14110f] placeholder:text-[#6f675c] focus:border-[#14110f] focus:outline-none"
            />

            {errorMsg && <p className="text-[11px] text-[#a63e3e]">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer border-0 bg-[#14110f] py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-[#a88a4e] disabled:opacity-50"
            >
              {submitting
                ? 'Submitting...'
                : `Submit Bespoke Request · ${formatMoney(totalInr, totalAed)}`}
            </button>
          </form>
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[12px] text-[#6f675c]">
              Your styling bag is empty. Choose a size beside a piece to save it.
            </p>
            <button
              type="button"
              onClick={() => setBagOpen(false)}
              className="mt-4 cursor-pointer border border-[#d6cfc3] bg-[#f5f1ea] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#14110f] hover:border-[#14110f]"
            >
              Return to Runway
            </button>
          </div>
        ) : (
          <>
            <div className="mt-2 divide-y divide-[#d6cfc3] border-t border-[#d6cfc3]">
              {items.map((item) => {
                const matchedSku = item.id.match(/VB-\d+-[A-Z]+/)?.[0]
                const thumbUrl = getComponentThumb(
                  matchedSku,
                  item.componentName,
                  item.imageUrl,
                  item.lookSlug
                )
                const linkedLook = looks.find((l) => l.slug === item.lookSlug)
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 py-3.5 sm:grid-cols-[60px_1fr_auto] sm:gap-[18px] sm:py-[18px]"
                  >
                    <img
                      src={thumbUrl}
                      alt={item.componentName}
                      className="h-[68px] w-[52px] bg-[#ece6da] object-contain sm:h-[80px] sm:w-[60px]"
                    />
                    <div className="min-w-0">
                      <h3 className="m-0 mb-1.5 text-[14px] font-medium text-[#14110f]">
                        {item.componentName}
                      </h3>
                      <p className="m-0 text-[12px] text-[#6f675c]">
                        Size {item.size} · Quantity {item.qty} ·{' '}
                        {formatMoney(item.priceInr * item.qty, item.priceAed * item.qty)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center border border-[#d6cfc3] bg-white text-[11px]">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(item.id, -1)}
                            className="cursor-pointer border-0 bg-transparent px-2 py-0.5 text-[#14110f] hover:bg-[#f5f1ea]"
                          >
                            −
                          </button>
                          <span className="px-2 tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQty(item.id, 1)}
                            className="cursor-pointer border-0 bg-transparent px-2 py-0.5 text-[#14110f] hover:bg-[#f5f1ea]"
                          >
                            +
                          </button>
                        </div>

                        {linkedLook && (
                          <Link
                            href={`/design?look=${encodeURIComponent(linkedLook.slug)}`}
                            onClick={() => setBagOpen(false)}
                            className="text-[11px] text-[#14110f] underline underline-offset-3 hover:text-[#a88a4e]"
                          >
                            Customise piece ↗
                          </Link>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.componentName}`}
                      className="cursor-pointer border-0 bg-transparent p-2 text-[20px] leading-none text-[#6f675c] hover:text-[#14110f] sm:p-3"
                    >
                      ×
                    </button>
                  </div>
                )
              })}
            </div>

            <p id="bag-total" className="py-3 text-right text-[15px] font-medium text-[#14110f]">
              Reference subtotal {formatMoney(totalInr, totalAed)}
            </p>

            <button
              id="export-bag"
              type="button"
              onClick={handleDownloadShortlist}
              className="flex w-full cursor-pointer items-center justify-center gap-2 border-0 bg-[#14110f] px-5 py-4 text-[12px] font-medium tracking-[0.04em] text-[#fff] transition-colors hover:bg-[#a88a4e]"
            >
              <Download size={14} strokeWidth={1.4} />
              Download outfit shortlist
            </button>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onTrackEvent?.('checkout_started', items[0]?.lookSlug)
                  setCheckoutMode(true)
                }}
                className="cursor-pointer border border-[#14110f] bg-[#fbf9f5] py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#14110f] transition-colors hover:bg-[#14110f] hover:text-[#fbf9f5]"
              >
                Reserve with Atelier
              </button>
              <Link
                href={`/appointments?look=${encodeURIComponent(items[0]?.lookSlug || 'look-01')}`}
                onClick={() => {
                  onTrackEvent?.('fitting_clicked', items[0]?.lookSlug)
                  setBagOpen(false)
                }}
                className="border border-[#d6cfc3] bg-[#f5f1ea] py-3 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6f675c] transition-colors hover:border-[#14110f] hover:text-[#14110f]"
              >
                Book a fitting instead
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
