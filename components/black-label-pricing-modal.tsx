'use client'

import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Lock, X } from 'lucide-react'
import type { CatalogProduct } from '@/lib/catalog-seed'

interface BlackLabelPricingModalProps {
  product: CatalogProduct | null
  initialSizeNote?: string
  onClose: () => void
}

export function BlackLabelPricingModal({
  product,
  initialSizeNote = '',
  onClose,
}: BlackLabelPricingModalProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState<'Dubai' | 'Delhi'>('Dubai')
  const [notes, setNotes] = useState(initialSizeNote)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [requestCode, setRequestCode] = useState<string | null>(null)

  useEffect(() => {
    setError(null)
    setRequestCode(null)
    setNotes(initialSizeNote || '')
  }, [product?.slug, initialSizeNote])

  useEffect(() => {
    if (!product) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product, onClose])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!product) return
    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          location,
          service: 'Black Label Private Pricing',
          productSlug: product.slug,
          productName: product.name,
          source: 'black_label_pricing_modal',
          sourcePage:
            typeof window !== 'undefined'
              ? window.location.pathname
              : '/collections',
          message: notes.trim()
            ? `Black Label pricing enquiry for ${product.name} (${product.fabricComposition}). Notes: ${notes.trim()}`
            : `Black Label private pricing enquiry for ${product.name} (${product.fabricComposition}).`,
        }),
      })

      const data = (await res.json()) as {
        leadCode?: string
        lead?: { leadCode?: string }
        error?: string
      }

      const code = data.leadCode || data.lead?.leadCode
      if (!res.ok || !code) {
        setError(data.error || 'Unable to submit pricing request. Please try again.')
        return
      }

      setRequestCode(code)
    } catch {
      setError('Network error while submitting request. Please check your connection.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#180d09]/75 px-4 py-6 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="black-label-modal-title"
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto border border-[#c19a5b]/45 bg-[#faf7f2] p-5 text-[#3d2419] shadow-2xl sm:p-9"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close pricing enquiry dialog"
              className="absolute right-5 top-5 border border-[#3d2419]/20 p-1.5 text-[#5c4337] transition-colors hover:border-[#3d2419] hover:text-[#3d2419]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <div className="inline-flex items-center gap-2 bg-[#1c100b] px-3 py-1 text-[9px] uppercase tracking-[0.26em] text-[#d6b680]">
              <Lock className="h-3 w-3" strokeWidth={1.5} />
              <span>Black Label · Private Pricing</span>
            </div>

            <h2
              id="black-label-modal-title"
              className="mt-4 font-serif text-2xl font-light text-[#3d2419] sm:text-3xl"
            >
              {product.name}
            </h2>
            <p className="mt-1.5 text-xs uppercase tracking-[0.18em] text-[#8a6a43]">
              {product.fabricComposition}
            </p>

            {requestCode ? (
              <div className="mt-6 border border-[#3d2419]/20 bg-[#f3eae0] p-6">
                <div className="flex items-center gap-2 text-[#3d2419]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#3d2419] text-[#faf7f2]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <p className="text-xs font-medium uppercase tracking-[0.22em]">
                    Pricing Request Logged
                  </p>
                </div>

                <div className="mt-4 border border-[#3d2419]/25 bg-[#faf7f2] px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#6d5447]">
                    Reference Request ID
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold tracking-wider text-[#3d2419]">
                    {requestCode}
                  </p>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#5c4337]">
                  Our private client concierge will reach out via phone or WhatsApp to share the Black Label commissioning quotation, fabric availability, and fitting schedule in {location}.
                </p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 w-full bg-[#3d2419] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#faf7f2] transition-colors hover:bg-[#2a1810]"
                >
                  Return to Collection
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <p className="text-xs leading-relaxed text-[#5c4337]">
                  Black Label commissions are quoted privately according to cloth reserve and construction timeline. Leave your contact details below and our atelier will confirm pricing directly.
                </p>

                {error && (
                  <p className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    {error}
                  </p>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6d5447]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Kapoor"
                      className="w-full border border-[#dfd1c2] bg-white px-3.5 py-2.5 text-sm text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6d5447]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+971 50 000 0000"
                      className="w-full border border-[#dfd1c2] bg-white px-3.5 py-2.5 text-sm text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6d5447]">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@domain.com"
                      className="w-full border border-[#dfd1c2] bg-white px-3.5 py-2.5 text-sm text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6d5447]">
                      Preferred Salon
                    </label>
                    <select
                      value={location}
                      onChange={(e) =>
                        setLocation(e.target.value === 'Delhi' ? 'Delhi' : 'Dubai')
                      }
                      className="w-full border border-[#dfd1c2] bg-white px-3.5 py-2.5 text-sm text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                    >
                      <option value="Dubai">Dubai</option>
                      <option value="Delhi">New Delhi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-[#6d5447]">
                    Size, Occasion or Timing Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="E.g. Size 42, needed in Dubai before November gala..."
                    className="w-full border border-[#dfd1c2] bg-white px-3.5 py-2 text-sm text-[#3d2419] focus:border-[#3d2419] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#1c100b] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b680] transition-colors hover:bg-[#3d2419] hover:text-[#faf7f2] disabled:opacity-60"
                >
                  {submitting ? 'Submitting Request...' : 'Request Private Pricing'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
