'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Calendar, Loader2, Lock, Printer, X } from 'lucide-react'
import type {
  AtelierFabric,
  AtelierGarment,
  PriceBreakdown,
} from '@/lib/atelier-types'
import { formatAtelierPrice } from '@/lib/atelier-engine'
import { useAtelierStore } from '@/lib/use-atelier-store'
import { openPrintableRequestDocument } from '@/lib/invoice-print'
import { getStoredAttribution } from '@/components/utm-tracker'
import { WhatsAppEnquiryButton } from '@/components/whatsapp-concierge'
import {
  COAT_MEASUREMENT_FIELDS,
  TROUSER_MEASUREMENT_FIELDS,
} from '@/components/suit-size-chart'

type ProceedTab = 'fitting' | 'cart' | 'quote'

function handleRadioKeyNav(e: KeyboardEvent<HTMLElement>) {
  const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(e.key)) return
  const items = Array.from(
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')
  )
  if (items.length === 0) return
  const cur = items.findIndex((el) => el === document.activeElement)
  let next = cur >= 0 ? cur : 0
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    next = (next + 1) % items.length
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    next = (next - 1 + items.length) % items.length
  } else if (e.key === 'Home') {
    next = 0
  } else if (e.key === 'End') {
    next = items.length - 1
  }
  e.preventDefault()
  items[next].focus()
  items[next].click()
}

export function FitCheckoutModal({
  open,
  initialTab,
  garments,
  fabrics,
  pricing,
  onClose,
}: {
  open: boolean
  initialTab: ProceedTab
  garments: AtelierGarment[]
  fabrics: AtelierFabric[]
  pricing: PriceBreakdown
  onClose: () => void
  onDownloadPdf?: () => void
}) {
  const { design, currency, setCurrency, updateDesign, lastDesignCode, setLastDesignCode } =
    useAtelierStore()

  const [tab, setTab] = useState<ProceedTab>(initialTab)
  const [location, setLocation] = useState<'Dubai' | 'Delhi'>('Dubai')
  const [preferredDate, setPreferredDate] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [touched, setTouched] = useState<{ name?: boolean; phone?: boolean; email?: boolean }>({})
  const [submittedAttempt, setSubmittedAttempt] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<{
    orderCode: string
    leadCode: string
    designCode: string
    createdAt: string
    clientName: string
    clientPhone: string
    clientEmail: string
    notes: string
  } | null>(null)

  const dialogRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null
      setTab(initialTab)
      setConfirmation(null)
      setError(null)
      setTouched({})
      setSubmittedAttempt(false)
      setNotes(design.personalisation.interiorNote || '')

      requestAnimationFrame(() => {
        closeBtnRef.current?.focus({ preventScroll: true })
      })
    } else if (prevFocusRef.current) {
      const target = prevFocusRef.current
      prevFocusRef.current = null
      requestAnimationFrame(() => {
        target?.focus?.({ preventScroll: true })
      })
    }
  }, [open, initialTab, design.personalisation.interiorNote])

  useEffect(() => {
    if (confirmation) {
      requestAnimationFrame(() => {
        successHeadingRef.current?.focus({ preventScroll: true })
      })
    }
  }, [confirmation])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const currentGarment = garments.find((g) => g.code === design.garment) || garments[0]
  const currentFabric = fabrics.find((f) => f.id === design.fabricId) || fabrics[0]
  const isFabricSample = Boolean((currentFabric as { isSample?: boolean } | undefined)?.isSample)
  const fabricTitle = currentFabric
    ? isFabricSample
      ? currentFabric.name
      : currentFabric.name.replace(/\s*\[Sample\]/gi, '').trim()
    : 'Selected House Cloth'

  const showCoatMeasurements = design.garment !== 'trousers'
  const showTrouserMeasurements =
    design.garment !== 'blazer' && design.garment !== 'waistcoat'

  const trimmedName = clientName.trim()
  const rawPhone = clientPhone.trim()
  const phoneDigits = rawPhone.replace(/\D/g, '')
  const trimmedEmail = clientEmail.trim()

  const nameError =
    (touched.name || submittedAttempt) && trimmedName.length < 2
      ? 'Please enter your full name.'
      : null
  const phoneError =
    (touched.phone || submittedAttempt) && phoneDigits.length < 6
      ? 'Please enter a valid WhatsApp or phone number.'
      : null
  const emailError =
    (touched.email || submittedAttempt) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
      ? 'Please enter a valid email address.'
      : null

  const isFormValid =
    trimmedName.length >= 2 &&
    phoneDigits.length >= 6 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittedAttempt(true)
    if (!isFormValid) return

    setError(null)
    setSubmitting(true)

    try {
      const attr = getStoredAttribution()
      const orderType =
        tab === 'fitting'
          ? 'fitting_booking'
          : tab === 'quote'
            ? 'quote_request'
            : 'cart_order'

      const prefix = location === 'Dubai' ? '+971' : '+91'
      const normalizedPhone = rawPhone.startsWith('+') ? rawPhone : `${prefix} ${rawPhone}`
      const cleanNotes = notes.trim()

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          design,
          designCode: lastDesignCode,
          orderType,
          proceedType: tab,
          location,
          fitMethod: design.fitMethod,
          preferredDate: preferredDate || null,
          clientName: trimmedName,
          clientPhone: normalizedPhone,
          clientEmail: trimmedEmail,
          notes: cleanNotes,
          currency,
          ...attr,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Unable to submit request.')
        return
      }
      setLastDesignCode(data.designCode)
      setConfirmation({
        orderCode: data.requestId || data.orderCode,
        leadCode: data.leadCode,
        designCode: data.designCode,
        createdAt: data.order?.createdAt || new Date().toISOString(),
        clientName: trimmedName,
        clientPhone: normalizedPhone,
        clientEmail: trimmedEmail,
        notes: cleanNotes,
      })
    } catch {
      setError('Network error submitting your configuration.')
    } finally {
      setSubmitting(false)
    }
  }

  const proceedOptions: Array<{ id: ProceedTab; label: string }> = [
    { id: 'fitting', label: 'Book Fitting' },
    { id: 'cart', label: 'Buy Suit' },
    { id: 'quote', label: 'VIP Quote' },
  ]
  const activeProceedIdx = Math.max(
    0,
    proceedOptions.findIndex((o) => o.id === tab)
  )

  const finalCostDisplay = formatAtelierPrice(pricing.totalInr, pricing.totalAed, currency)
  const ctaLabel = submitting
    ? 'SENDING...'
    : tab === 'fitting'
      ? 'BOOK PRIVATE FITTING'
      : tab === 'quote'
        ? 'REQUEST VIP QUOTE'
        : `BUY SUIT · ${finalCostDisplay}`

  const firstName =
    confirmation?.clientName.split(' ')[0] || trimmedName.split(' ')[0] || 'Client'
  const studioCityText = location === 'Dubai' ? 'Dubai' : 'Delhi'
  const deliveryClean = pricing.deliveryEstimate.replace(/\s*\(2 private fittings\)/i, '').trim()

  return (
    <div
      ref={backdropRef}
      data-lenis-prevent=""
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose()
      }}
      className="vf-om-backdrop p-0 sm:p-4 md:p-6"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vf-om-title"
        className="vf-om-dialog"
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          title="Close dialog"
          aria-label="Close order modal"
          className="absolute right-4 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--ink-2)] transition-colors hover:bg-[#2A1810]/6 hover:text-[var(--ink)] md:right-6 md:top-6"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </button>

        {/* Mobile Final Cost Header */}
        <div className="shrink-0 border-b border-[var(--line)] bg-[var(--panel)] px-5 py-4 pr-16 md:hidden">
          <span className="block text-[10px] uppercase tracking-[0.16em] text-[var(--gold-text)]">
            {currentGarment?.name || '2-Piece Bespoke Suit'}
          </span>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <span className="font-serif text-[24px] leading-none text-[var(--ink)] [font-variant-numeric:lining-nums_tabular-nums]">
              {finalCostDisplay}
            </span>
            <button
              type="button"
              onClick={() => setCurrency(currency === 'INR' ? 'AED' : 'INR')}
              className="text-[11px] font-medium text-[var(--gold-text)] underline underline-offset-2"
            >
              {currency === 'INR' ? 'Switch to AED' : 'Switch to INR'}
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* LEFT COLUMN: Simple Final Cost Summary Only (No Breakdown) */}
          <aside className="hidden shrink-0 flex-col justify-between bg-[#F3EEE7]/65 md:flex md:w-[300px] md:border-r md:border-[var(--line)] md:p-8 lg:p-9">
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--gold-text)]">
                YOUR BESPOKE SUIT
              </span>
              <h2
                id="vf-om-title"
                className="mt-2 font-serif text-[28px] font-normal leading-[1.15] text-[var(--ink)]"
              >
                {currentGarment?.name || '2-Piece Bespoke Suit'}
              </h2>
              <p className="mt-2 text-[13px] leading-snug text-[var(--ink-2)]">{fabricTitle}</p>
              <div className="vf-om-goldline mt-6" />

              <div className="mt-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-2)]">
                    Final Cost
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrency(currency === 'INR' ? 'AED' : 'INR')}
                    aria-label="Switch currency between INR and AED"
                    className="text-[11px] font-medium text-[var(--gold-text)] underline underline-offset-2 hover:text-[var(--ink)]"
                  >
                    {currency === 'INR' ? 'INR / AED' : 'AED / INR'}
                  </button>
                </div>
                <p className="mt-2 font-serif text-[36px] font-normal leading-none text-[var(--ink)] [font-variant-numeric:lining-nums_tabular-nums]">
                  {finalCostDisplay}
                </p>
              </div>
            </div>

            <div className="border-t border-[var(--line)] pt-5 text-[12px] leading-relaxed text-[var(--ink-2)]">
              <p>Estimated delivery {deliveryClean} · 2 private fittings</p>
              <p className="mt-1.5 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]" strokeWidth={1.6} />
                <span>No payment today.</span>
              </p>
            </div>
          </aside>

          {/* RIGHT COLUMN: Simplified Form or Confirmation */}
          <div className="flex min-h-0 flex-1 flex-col bg-[var(--panel)]">
            {confirmation ? (
              <div
                aria-live="polite"
                className="flex flex-1 flex-col items-start justify-center px-6 py-10 md:px-12 md:py-12"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)]">
                  <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" aria-hidden="true">
                    <path
                      d="M6 14.5 L11.5 20 L22 9"
                      stroke="#B89B6A"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="vf-om-check-path"
                    />
                  </svg>
                </div>

                <h3
                  ref={successHeadingRef}
                  tabIndex={-1}
                  className="mt-5 font-serif text-[28px] font-normal leading-tight text-[var(--ink)] focus:outline-none"
                >
                  Thank you, {firstName}.
                </h3>

                <p className="mt-3 max-w-md text-[14px] leading-relaxed text-[var(--ink-2)]">
                  Our studio in {studioCityText} will reach you on WhatsApp within 24 hours to
                  confirm your {tab === 'fitting' ? 'fitting' : tab === 'quote' ? 'quote' : 'order'}
                  .
                </p>

                <div className="mt-6 w-full max-w-md border-y border-[var(--line)] py-3.5 text-[13px] text-[var(--ink-2)]">
                  <div className="flex items-center justify-between gap-4">
                    <span>
                      Ref {confirmation.orderCode} · Design {confirmation.designCode}
                    </span>
                    <strong className="font-serif text-[20px] font-normal text-[var(--ink)] [font-variant-numeric:lining-nums_tabular-nums]">
                      {finalCostDisplay}
                    </strong>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-6 text-[13px]">
                  <button
                    type="button"
                    onClick={() =>
                      openPrintableRequestDocument({
                        mode: 'receipt',
                        requestId: confirmation.orderCode,
                        designCode: confirmation.designCode,
                        leadCode: confirmation.leadCode,
                        categoryLabel: 'Custom Suit Bespoke Request',
                        createdAt: confirmation.createdAt,
                        status: 'Pending Confirmation Call',
                        location,
                        customerName: confirmation.clientName,
                        customerPhone: confirmation.clientPhone,
                        customerEmail: confirmation.clientEmail,
                        items: [
                          {
                            title: `${currentGarment?.name || 'Bespoke Suit'} — ${fabricTitle}`,
                            detail: `Cut: ${design.style.breasted} · ${design.style.lapelType} (${design.style.lapelWidth}) · Sleeve cuffs: ${design.jacketDetails.sleeveButtons === 'functional' ? 'Functional' : 'Classic'} · Internal lining: ${design.lining.style === 'half' ? 'Half' : design.lining.style === 'no-lining' ? 'No Lining' : 'Full'}`,
                            qty: 1,
                            amountText: finalCostDisplay,
                          },
                        ],
                        totalDisplay: finalCostDisplay,
                        notes: confirmation.notes,
                      })
                    }
                    className="inline-flex items-center gap-2 font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--gold-text)]"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Download summary</span>
                  </button>

                  <WhatsAppEnquiryButton
                    label="Message via WhatsApp"
                    location={location}
                    productName={`${currentGarment?.name} (${confirmation.designCode})`}
                    context={`Vanshika Babbar Custom Suit Request ${confirmation.orderCode} (Design ${confirmation.designCode}, Lead ${confirmation.leadCode}).`}
                    variant="dark"
                  />

                  <button
                    type="button"
                    onClick={onClose}
                    className="font-medium text-[var(--ink-2)] underline underline-offset-4 hover:text-[var(--ink)]"
                  >
                    Continue designing
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
                <div
                  data-lenis-prevent=""
                  className="vf-om-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 md:px-9 md:pb-4 md:pt-8 lg:px-10"
                >
                  {/* 01 · HOW WOULD YOU LIKE TO PROCEED */}
                  <section aria-labelledby="vf-step-01" className="space-y-3">
                    <div
                      role="radiogroup"
                      aria-label="How would you like to proceed"
                      onKeyDown={handleRadioKeyNav}
                      className="relative grid h-11 grid-cols-3 rounded-[8px] bg-[#F3EEE7] p-[3px]"
                    >
                      <span
                        aria-hidden="true"
                        className="vf-om-seg-pill pointer-events-none absolute bottom-[3px] left-[3px] top-[3px] rounded-[6px] bg-white shadow-[0_1px_3px_rgba(42,24,16,0.12)]"
                        style={{
                          width: 'calc((100% - 6px) / 3)',
                          transform: `translateX(${activeProceedIdx * 100}%)`,
                        }}
                      />
                      {proceedOptions.map((opt) => {
                        const isActive = opt.id === tab
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            onClick={() => setTab(opt.id)}
                            className={`relative z-10 flex items-center justify-center whitespace-nowrap rounded-[6px] px-1.5 text-[11.5px] font-medium transition-colors sm:px-2 sm:text-[13px] ${
                              isActive
                                ? 'text-[var(--ink)]'
                                : 'text-[var(--muted)] hover:text-[var(--ink-2)]'
                            }`}
                          >
                            <span>{opt.label}</span>
                          </button>
                        )
                      })}
                    </div>

                    {tab !== 'quote' && (
                      <div className="space-y-3">
                        <div
                          role="radiogroup"
                          aria-label="Fit method"
                          onKeyDown={handleRadioKeyNav}
                          className="grid grid-cols-3 gap-2"
                        >
                          {(
                            [
                              { id: 'book-fitting', label: 'Private Visit' },
                              { id: 'enter-measurements', label: 'Enter Size' },
                              { id: 'share-photo', label: 'Send a Suit' },
                            ] as const
                          ).map((fm) => {
                            const selected = design.fitMethod === fm.id
                            return (
                              <button
                                key={fm.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() =>
                                  updateDesign((p) => ({ ...p, fitMethod: fm.id }), garments, fabrics)
                                }
                                className={`rounded-[8px] border px-2 py-2 text-[11px] font-medium transition-colors sm:px-3 sm:text-[12px] ${
                                  selected
                                    ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                                    : 'border-[var(--line-strong)] bg-white text-[var(--ink-2)] hover:border-[var(--ink)]'
                                }`}
                              >
                                {fm.label}
                              </button>
                            )
                          })}
                        </div>

                        {design.fitMethod === 'enter-measurements' && (
                          <div className="space-y-3 rounded-[10px] border border-[var(--line)] bg-[#F7F2EB] p-3.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-2)]">
                                Measurements ({design.measurements.unit.toUpperCase()})
                              </span>
                              <div className="inline-flex gap-1">
                                {(['in', 'cm'] as const).map((u) => (
                                  <button
                                    key={u}
                                    type="button"
                                    onClick={() =>
                                      updateDesign(
                                        (p) => ({
                                          ...p,
                                          measurements: { ...p.measurements, unit: u },
                                        }),
                                        garments,
                                        fabrics
                                      )
                                    }
                                    className={`rounded-[6px] px-2 py-0.5 text-[11px] uppercase ${
                                      design.measurements.unit === u
                                        ? 'bg-[var(--ink)] font-medium text-white'
                                        : 'text-[var(--muted)]'
                                    }`}
                                  >
                                    {u}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {showCoatMeasurements && (
                              <div>
                                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink)]">
                                  Coat
                                </p>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
                                  {COAT_MEASUREMENT_FIELDS.map((mf) => (
                                    <label key={mf.key} className="block">
                                      <span className="block text-[11px] text-[var(--ink-2)]">
                                        {mf.label}
                                      </span>
                                      <input
                                        type="text"
                                        inputMode="decimal"
                                        value={design.measurements[mf.key] || ''}
                                        onChange={(e) =>
                                          updateDesign(
                                            (p) => ({
                                              ...p,
                                              measurements: {
                                                ...p.measurements,
                                                [mf.key]: e.target.value,
                                              },
                                            }),
                                            garments,
                                            fabrics
                                          )
                                        }
                                        placeholder={
                                          design.measurements.unit === 'cm' ? mf.hintCm : mf.hintIn
                                        }
                                        className="mt-0.5 h-9 w-full rounded-[6px] border border-[var(--line-strong)] bg-white px-2 text-base text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none sm:h-8 sm:text-[12px]"
                                      />
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}

                            {showTrouserMeasurements && (
                              <div>
                                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink)]">
                                  Trousers
                                </p>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
                                  {TROUSER_MEASUREMENT_FIELDS.map((mf) => (
                                    <label key={mf.key} className="block">
                                      <span className="block text-[11px] text-[var(--ink-2)]">
                                        {mf.label}
                                      </span>
                                      <input
                                        type="text"
                                        inputMode="decimal"
                                        value={design.measurements[mf.key] || ''}
                                        onChange={(e) =>
                                          updateDesign(
                                            (p) => ({
                                              ...p,
                                              measurements: {
                                                ...p.measurements,
                                                [mf.key]: e.target.value,
                                              },
                                            }),
                                            garments,
                                            fabrics
                                          )
                                        }
                                        placeholder={
                                          design.measurements.unit === 'cm' ? mf.hintCm : mf.hintIn
                                        }
                                        className="mt-0.5 h-9 w-full rounded-[6px] border border-[var(--line-strong)] bg-white px-2 text-base text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none sm:h-8 sm:text-[12px]"
                                      />
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </section>

                  {/* 02 · SALON CITY */}
                  <section aria-label="Salon location">
                    <div
                      role="radiogroup"
                      aria-label="Select studio city"
                      onKeyDown={handleRadioKeyNav}
                      className="grid grid-cols-2 border-b border-[var(--line)]"
                    >
                      {(['Dubai', 'Delhi'] as const).map((loc, idx) => {
                        const selected = location === loc
                        return (
                          <button
                            key={loc}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setLocation(loc)}
                            className={`relative flex h-11 items-center justify-center text-[12px] font-medium uppercase tracking-[0.16em] transition-colors ${
                              idx === 0 ? 'border-r border-[var(--line)]' : ''
                            } ${
                              selected
                                ? 'text-[var(--ink)]'
                                : 'text-[var(--muted)] hover:text-[var(--ink-2)]'
                            }`}
                          >
                            <span>{loc === 'Dubai' ? 'Dubai, UAE' : 'Delhi, India'}</span>
                            {selected && (
                              <span
                                aria-hidden="true"
                                className="absolute bottom-0 left-6 right-6 h-[2px] bg-[var(--gold)]"
                              />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </section>

                  {/* 03 · YOUR DETAILS */}
                  <section aria-label="Your contact details" className="space-y-4">
                    <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="vf-om-name"
                          className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-2)]"
                        >
                          Full name <span className="text-[var(--gold)]">*</span>
                        </label>
                        <input
                          id="vf-om-name"
                          required
                          type="text"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                          placeholder="Your name"
                          className="h-10 w-full border-b border-[var(--line-strong)] bg-transparent text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-b-[1.5px] focus:border-[var(--gold)] focus:outline-none sm:text-[14px]"
                        />
                        {nameError && (
                          <p className="mt-1 text-[11px] text-[var(--err)]">{nameError}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="vf-om-phone"
                          className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-2)]"
                        >
                          Phone / WhatsApp <span className="text-[var(--gold)]">*</span>
                        </label>
                        <div className="flex h-10 items-center border-b border-[var(--line-strong)] focus-within:border-b-[1.5px] focus-within:border-[var(--gold)]">
                          <span className="mr-2 shrink-0 text-[14px] text-[var(--ink-2)] [font-variant-numeric:lining-nums_tabular-nums]">
                            {location === 'Dubai' ? '+971' : '+91'}
                          </span>
                          <input
                            id="vf-om-phone"
                            required
                            type="tel"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                            placeholder={location === 'Dubai' ? '50 123 4567' : '98100 12345'}
                            className="h-full w-full bg-transparent text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none sm:text-[14px]"
                          />
                        </div>
                        {phoneError && (
                          <p className="mt-1 text-[11px] text-[var(--err)]">{phoneError}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="vf-om-email"
                          className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-2)]"
                        >
                          Email <span className="text-[var(--gold)]">*</span>
                        </label>
                        <input
                          id="vf-om-email"
                          required
                          type="email"
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                          placeholder="name@domain.com"
                          className="h-10 w-full border-b border-[var(--line-strong)] bg-transparent text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-b-[1.5px] focus:border-[var(--gold)] focus:outline-none sm:text-[14px]"
                        />
                        {emailError && (
                          <p className="mt-1 text-[11px] text-[var(--err)]">{emailError}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="vf-om-date"
                          className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-2)]"
                        >
                          Preferred date
                        </label>
                        <div className="relative flex h-10 items-center border-b border-[var(--line-strong)] focus-within:border-b-[1.5px] focus-within:border-[var(--gold)]">
                          <input
                            id="vf-om-date"
                            type="date"
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                            className="h-full w-full bg-transparent pr-7 text-[14px] text-[var(--ink)] focus:outline-none [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-8 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                          />
                          <Calendar
                            aria-hidden="true"
                            className="pointer-events-none absolute right-0.5 h-4 w-4 text-[var(--ink-2)]"
                            strokeWidth={1.5}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="vf-om-notes"
                        className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-2)]"
                      >
                        Note (optional)
                      </label>
                      <input
                        id="vf-om-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Event date, group size, or tailoring preference..."
                        className="h-10 w-full border-b border-[var(--line-strong)] bg-transparent text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-b-[1.5px] focus:border-[var(--gold)] focus:outline-none sm:text-[14px]"
                      />
                    </div>

                    {error && <p className="text-[12px] text-[var(--err)]">{error}</p>}
                  </section>
                </div>

                {/* Sticky Bottom Primary Action */}
                <div className="shrink-0 border-t border-[var(--line)] bg-[var(--panel)] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 md:border-t-0 md:px-9 md:pb-6 md:pt-3 lg:px-10">
                  <button
                    type="submit"
                    disabled={!isFormValid || submitting}
                    className="vf-om-cta"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{ctaLabel}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
