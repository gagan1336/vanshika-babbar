'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { MessageCircle, X, Copy, Check } from 'lucide-react'
import {
  BRAND,
  buildWhatsAppMessage,
  getWhatsAppDirectUrl,
  type AtelierLocation,
} from '@/lib/brand-config'
import { getStoredAttribution } from './utm-tracker'

interface WhatsAppButtonProps {
  label?: string
  context?: string
  productName?: string
  productSlug?: string
  service?: string
  location?: AtelierLocation
  variant?: 'dark' | 'light' | 'outline'
  className?: string
}

export function WhatsAppEnquiryButton({
  label = 'Enquire via WhatsApp',
  context,
  productName,
  productSlug,
  service,
  location = 'Dubai',
  variant = 'outline',
  className = '',
}: WhatsAppButtonProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [selectedLoc, setSelectedLoc] = useState<AtelierLocation>(location)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [leadCode, setLeadCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const message = buildWhatsAppMessage({
    context,
    productName,
    service,
    location: selectedLoc,
    leadCode: leadCode || undefined,
  })
  const directUrl = getWhatsAppDirectUrl(message)

  const variantClasses =
    variant === 'dark'
      ? 'border border-chocolate bg-chocolate text-ivory hover:bg-chocolate-deep'
      : variant === 'light'
      ? 'border border-gold bg-gold text-chocolate-deep hover:bg-gold-light'
      : 'border border-chocolate/25 text-chocolate hover:border-gold hover:bg-beige/40'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleConciergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const attr = getStoredAttribution()
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          location: selectedLoc,
          service: productName ? 'Product Enquiry' : service || 'General Consultation',
          message,
          source: 'whatsapp_concierge',
          sourcePage: pathname || '/',
          productSlug: productSlug || null,
          productName: productName || null,
          ...attr,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Unable to log WhatsApp enquiry.')
        return
      }
      setLeadCode(data.leadCode)
      const updatedUrl = getWhatsAppDirectUrl(
        buildWhatsAppMessage({
          context,
          productName,
          service,
          location: selectedLoc,
          leadCode: data.leadCode,
        })
      )
      if (updatedUrl) {
        window.open(updatedUrl, '_blank', 'noopener,noreferrer')
      }
    } catch {
      setError('Network error while recording your enquiry.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[10px] uppercase tracking-luxe transition-all duration-300 ${variantClasses} ${className}`}
      >
        <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp Private Concierge"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-chocolate-deep/75 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto border border-gold/30 bg-ivory p-5 text-chocolate shadow-2xl sm:p-9">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp concierge"
              className="absolute right-5 top-5 p-1 text-taupe transition-colors hover:text-chocolate"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="text-[9px] uppercase tracking-luxe text-gold">
              WhatsApp Private Concierge
            </span>
            <h3 className="mt-2 font-serif text-3xl font-light text-chocolate">
              {productName ? `Enquire: ${productName}` : 'Direct Atelier Concierge'}
            </h3>

            {!BRAND.whatsappNumber && (
              <div className="mt-4 border border-gold/40 bg-beige/60 px-4 py-3 text-[12px] leading-relaxed text-chocolate">
                <strong>Placeholder Notice:</strong> Official client WhatsApp number is pending
                confirmation. Submitting below assigns a tracked Lead ID immediately and
                prepares your message for WhatsApp handoff once configured.
              </div>
            )}

            {leadCode ? (
              <div className="mt-6 space-y-5 border border-chocolate/15 bg-alabaster p-6">
                <p className="text-[10px] uppercase tracking-luxe text-gold">
                  Enquiry Recorded · Reference {leadCode}
                </p>
                <p className="text-[14px] leading-relaxed text-taupe">
                  Your {selectedLoc} concierge request has been logged for our team.
                </p>
                <div className="border border-chocolate/10 bg-ivory p-4 text-[13px] text-chocolate">
                  {message}
                </div>
                <div className="flex flex-wrap gap-3">
                  {directUrl && (
                    <a
                      href={directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-chocolate bg-chocolate px-5 py-3 text-[10px] uppercase tracking-luxe text-ivory hover:bg-gold hover:text-chocolate-deep"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Open WhatsApp Chat
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 border border-chocolate/25 px-5 py-3 text-[10px] uppercase tracking-luxe text-chocolate hover:border-gold"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Message Copied' : 'Copy Message'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConciergeSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="text-[9px] uppercase tracking-luxe text-taupe">
                    Preferred Atelier
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(['Dubai', 'Delhi'] as const).map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setSelectedLoc(loc)}
                        className={`border py-2.5 text-[10px] uppercase tracking-luxe transition-colors ${
                          selectedLoc === loc
                            ? 'border-chocolate bg-chocolate text-ivory'
                            : 'border-chocolate/20 text-chocolate hover:border-gold'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[9px] uppercase tracking-luxe text-taupe">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full border-b border-chocolate/25 bg-transparent py-2 text-[14px] text-chocolate placeholder:text-taupe/50 focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-luxe text-taupe">
                      WhatsApp / Phone *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+971 / +91 ..."
                      className="mt-1.5 w-full border-b border-chocolate/25 bg-transparent py-2 text-[14px] text-chocolate placeholder:text-taupe/50 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-luxe text-taupe">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="mt-1.5 w-full border-b border-chocolate/25 bg-transparent py-2 text-[14px] text-chocolate placeholder:text-taupe/50 focus:border-gold focus:outline-none"
                  />
                </div>

                <div className="border border-chocolate/10 bg-alabaster p-3 text-[12px] text-taupe">
                  <span className="block text-[9px] uppercase tracking-luxe text-gold">
                    Prepared Message
                  </span>
                  <p className="mt-1 text-chocolate/90">{message}</p>
                </div>

                {error && <p className="text-[12px] text-red-700">{error}</p>}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 border border-chocolate bg-chocolate px-6 py-3.5 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                  >
                    {submitting
                      ? 'Preparing Concierge...'
                      : directUrl
                      ? 'Continue to WhatsApp'
                      : 'Request WhatsApp Follow-Up'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="border border-chocolate/20 px-4 py-3.5 text-[10px] uppercase tracking-luxe text-chocolate hover:border-gold"
                  >
                    {copied ? 'Copied' : 'Copy Text'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
