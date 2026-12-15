'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowRight, Check } from 'lucide-react'
import {
  APPOINTMENT_REQUIREMENTS,
  SERVICES_LIST,
  type AtelierLocation,
} from '@/lib/brand-config'
import { getStoredAttribution } from './utm-tracker'
import { WhatsAppEnquiryButton } from './whatsapp-concierge'

type ConsultationFormat = 'Home Visit' | 'Executive Office / Hotel' | 'Virtual Consultation'
type TimeWindow = 'Flexible' | 'Morning (10–1)' | 'Afternoon (2–5)' | 'Evening (5–8)'

const CONSULTATION_FORMATS: ConsultationFormat[] = [
  'Home Visit',
  'Executive Office / Hotel',
  'Virtual Consultation',
]

const TIME_WINDOWS: TimeWindow[] = [
  'Flexible',
  'Morning (10–1)',
  'Afternoon (2–5)',
  'Evening (5–8)',
]

interface AppointmentFormProps {
  mode?: 'appointment' | 'product' | 'contact'
  tone?: 'default' | 'runway' | 'dossier'
  defaultLocation?: AtelierLocation
  defaultService?: string
  productSlug?: string | null
  productName?: string | null
  heading?: string
  subheading?: string
}

export function AppointmentForm({
  mode = 'appointment',
  tone = 'default',
  defaultLocation = 'Dubai',
  defaultService = 'Bespoke Suit',
  productSlug = null,
  productName = null,
  heading,
  subheading,
}: AppointmentFormProps) {
  const pathname = usePathname()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState<AtelierLocation>(defaultLocation)
  const [consultationFormat, setConsultationFormat] =
    useState<ConsultationFormat>('Home Visit')
  const [visitArea, setVisitArea] = useState('')
  const [service, setService] = useState(
    productName ? 'Product Enquiry' : defaultService
  )
  const [preferredDate, setPreferredDate] = useState('')
  const [preferredWindow, setPreferredWindow] = useState<TimeWindow>('Flexible')
  const [message, setMessage] = useState(
    productName ? `I would like to enquire regarding ${productName}.` : ''
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedLead, setSubmittedLead] = useState<{
    leadCode: string
    location: AtelierLocation
    service: string
  } | null>(null)

  const isDossier = tone === 'dossier'
  const isRunway = tone === 'runway'

  const formTitle =
    heading ||
    (isDossier
      ? 'Arrange Your Private Appointment'
      : mode === 'product'
      ? 'Private Product Enquiry'
      : mode === 'contact'
      ? 'Direct House Enquiry'
      : 'Private Appointment Request')

  const formSub =
    subheading ||
    (isDossier
      ? 'This is a private visiting bespoke service—not a retail store. Once confirmed, our master tailors come to your address to measure and craft for you.'
      : 'Select your preferred city in Dubai or New Delhi. Once confirmed, our visiting tailors coordinate directly with you.')

  const buildSubmittedMessage = () => {
    const trimmed = message.trim()
    if (!isDossier) return trimmed
    const prefs = [
      `Visit Type: ${consultationFormat}`,
      consultationFormat !== 'Virtual Consultation' && visitArea.trim()
        ? `Visit Location: ${visitArea.trim()}`
        : null,
      preferredWindow !== 'Flexible' ? `Window: ${preferredWindow}` : null,
    ].filter(Boolean)
    const meta = prefs.join(' · ')
    if (!trimmed) return meta
    return `${meta}\n${trimmed}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const attr = getStoredAttribution()
      const source =
        mode === 'product'
          ? 'product_enquiry'
          : mode === 'contact'
          ? 'contact_form'
          : 'appointment_form'

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          location,
          service,
          preferredDate: preferredDate || null,
          message: buildSubmittedMessage(),
          source,
          sourcePage: pathname || '/',
          productSlug,
          productName,
          ...attr,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Please verify your details and try again.')
        return
      }

      setSubmittedLead({
        leadCode: data.leadCode,
        location: data.location,
        service: data.service,
      })
    } catch {
      setError('Unable to reach our server right now. Please try again shortly.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setSubmittedLead(null)
    setName('')
    setPhone('')
    setEmail('')
    setVisitArea('')
    setPreferredDate('')
    setPreferredWindow('Flexible')
    setConsultationFormat('Home Visit')
    setMessage('')
  }

  if (submittedLead) {
    return (
      <div
        className={
          isDossier
            ? 'border border-[#dfd1c2] border-t-2 border-t-[#3d2419] bg-[#fdfbf8] p-8 shadow-[0_24px_60px_-34px_rgba(42,24,16,0.2)] sm:p-12'
            : isRunway
            ? 'border border-[#d6cfc3] bg-[#f5f1ea] p-8 text-[#14110f] sm:p-12'
            : 'border border-gold/40 bg-alabaster p-8 sm:p-12'
        }
      >
        <div className="flex items-center justify-between border-b border-[#e6dcd0] pb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center border border-[#3d2419] bg-[#3d2419] font-serif text-lg tracking-wider text-[#d6b680]">
            VB
          </div>
          <span className="border border-[#c19a5b]/50 bg-[#faf7f2] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#3d2419]">
            Ref · {submittedLead.leadCode}
          </span>
        </div>

        <p className="mt-7 text-[10px] uppercase tracking-[0.28em] text-[#a57c45]">
          Visiting Fitting Registry
        </p>
        <h3 className="mt-3 font-serif text-3xl font-light text-[#3d2419] sm:text-4xl">
          Your Private Request Is Registered.
        </h3>
        <p className="mt-4 max-w-lg text-[14px] leading-[1.85] text-[#5c4337]">
          Our <span className="font-medium text-[#3d2419]">{submittedLead.location}</span>{' '}
          travelling tailoring team has received your dossier regarding{' '}
          <span className="font-medium text-[#3d2419]">{submittedLead.service}</span>. Once
          confirmed, we travel to your location to present cloth books, measure personally,
          and craft your suit—no store visit is required.
        </p>

        {isDossier && (
          <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-[#e6dcd0] py-5 text-[12px] sm:grid-cols-3">
            <div>
              <dt className="text-[9.5px] uppercase tracking-[0.2em] text-[#85746a]">City</dt>
              <dd className="mt-1 font-medium text-[#3d2419]">{submittedLead.location}</dd>
            </div>
            <div>
              <dt className="text-[9.5px] uppercase tracking-[0.2em] text-[#85746a]">Visit Type</dt>
              <dd className="mt-1 font-medium text-[#3d2419]">{consultationFormat}</dd>
            </div>
            <div>
              <dt className="text-[9.5px] uppercase tracking-[0.2em] text-[#85746a]">Reference</dt>
              <dd className="mt-1 font-medium text-[#3d2419]">{submittedLead.leadCode}</dd>
            </div>
          </dl>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <WhatsAppEnquiryButton
            label="Follow Up on WhatsApp"
            location={submittedLead.location}
            service={submittedLead.service}
            productName={productName || undefined}
            context={`Following up on my visiting fitting request (${submittedLead.leadCode}).`}
            variant="dark"
          />
          <button
            type="button"
            onClick={resetForm}
            className="cursor-pointer border border-[#d6cfc3] bg-white px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#3d2419] transition-colors hover:border-[#3d2419]"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    )
  }

  const surfaceClass = isDossier
    ? 'border border-[#dfd1c2] border-t-2 border-t-[#3d2419] bg-[#fdfbf8] p-5 shadow-[0_24px_60px_-34px_rgba(42,24,16,0.18)] sm:p-11'
    : isRunway
    ? 'border border-[#d6cfc3] bg-[#f5f1ea] p-5 sm:p-11 text-[#14110f]'
    : 'border border-chocolate/15 bg-alabaster p-5 sm:p-11'

  const dividerBorder = isRunway ? 'border-[#d6cfc3]' : 'border-[#e6dcd0]'
  const labelClass = isRunway
    ? 'text-[10px] uppercase tracking-[0.22em] text-[#6f675c]'
    : 'text-[10px] font-medium uppercase tracking-[0.22em] text-[#6d5447]'
  const inputClass = isRunway
    ? 'mt-2 w-full border-0 border-b border-[#d6cfc3] bg-transparent py-2.5 text-base text-[#14110f] placeholder:text-[#6f675c]/60 focus:border-[#14110f] focus:outline-none sm:text-[14px]'
    : 'mt-2 w-full border-b border-[#d9cbbd] bg-transparent py-2.5 text-base text-[#3d2419] placeholder:text-[#85746a]/65 transition-colors focus:border-[#3d2419] focus:outline-none sm:text-[14.5px]'
  const selectClass = isRunway
    ? 'mt-2 w-full border-0 border-b border-[#d6cfc3] bg-[#f5f1ea] py-2.5 text-base text-[#14110f] focus:border-[#14110f] focus:outline-none sm:text-[14px]'
    : 'mt-2 w-full border-b border-[#d9cbbd] bg-[#fdfbf8] py-2.5 text-base text-[#3d2419] transition-colors focus:border-[#3d2419] focus:outline-none sm:text-[14.5px]'

  return (
    <form onSubmit={handleSubmit} className={surfaceClass}>
      <div className={`mb-9 border-b ${dividerBorder} pb-7`}>
        <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#a57c45]">
          {mode === 'product'
            ? 'Assisted Sales & Bespoke Commission'
            : isDossier
            ? 'Private Visiting Fitting Dossier'
            : 'By Confirmed Visiting Appointment'}
        </span>
        <h2
          className={
            isRunway
              ? 'mt-2 font-serif text-3xl font-medium text-[#14110f]'
              : 'mt-2.5 font-serif text-3xl font-light text-[#3d2419] sm:text-4xl'
          }
        >
          {formTitle}
        </h2>
        <p className="mt-3 max-w-xl text-[13.5px] leading-[1.75] text-[#6d5447]">{formSub}</p>
      </div>

      {/* 01 · City & Visit Type */}
      <div className="mb-8">
        <div className="flex items-baseline justify-between">
          <label className={labelClass}>City Where We Visit You *</label>
          {isDossier && (
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#85746a]">
              Doorstep Service
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              { key: 'Dubai', city: 'Dubai, UAE', sub: 'We come to your address in Dubai' },
              { key: 'Delhi', city: 'New Delhi, India', sub: 'We come to your address in Delhi' },
            ] as const
          ).map((loc) => {
            const active = location === loc.key
            return (
              <button
                key={loc.key}
                type="button"
                onClick={() => setLocation(loc.key)}
                className={`group flex cursor-pointer items-center justify-between border px-4 py-3.5 text-left transition-all duration-200 ${
                  isRunway
                    ? active
                      ? 'border-[#14110f] bg-[#14110f] text-[#fbf9f5]'
                      : 'border-[#d6cfc3] bg-[#fbf9f5] text-[#14110f] hover:border-[#14110f]'
                    : active
                    ? 'border-[#3d2419] bg-[#3d2419] text-[#faf7f2]'
                    : 'border-[#dfd1c2] bg-[#faf7f2] text-[#3d2419] hover:border-[#3d2419]/60'
                }`}
              >
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-[0.18em]">
                    {loc.city}
                  </span>
                  {isDossier && (
                    <span
                      className={`mt-0.5 block text-[11px] ${
                        active ? 'text-[#d6b680]' : 'text-[#85746a]'
                      }`}
                    >
                      {loc.sub}
                    </span>
                  )}
                </div>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? 'border-[#d6b680] bg-[#d6b680] text-[#24140d]'
                      : 'border-[#d9cbbd] text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
              </button>
            )
          })}
        </div>

        {isDossier && (
          <div className="mt-5 space-y-5">
            <div>
              <span className={labelClass}>Where Should We Meet You?</span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CONSULTATION_FORMATS.map((fmt) => {
                  const active = consultationFormat === fmt
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setConsultationFormat(fmt)}
                      className={`cursor-pointer border px-3.5 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors ${
                        active
                          ? 'border-[#3d2419] bg-[#3d2419]/8 text-[#3d2419]'
                          : 'border-[#dfd1c2] bg-white text-[#706057] hover:border-[#3d2419]/50 hover:text-[#3d2419]'
                      }`}
                    >
                      {fmt}
                    </button>
                  )
                })}
              </div>
            </div>

            {consultationFormat !== 'Virtual Consultation' && (
              <div>
                <label htmlFor={`visit-area-${mode}`} className={labelClass}>
                  Your Visit Address / Neighborhood
                </label>
                <input
                  id={`visit-area-${mode}`}
                  type="text"
                  value={visitArea}
                  onChange={(e) => setVisitArea(e.target.value)}
                  placeholder="Residence, hotel, or office area (confirmed with our concierge)"
                  className={inputClass}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 02 · Client Coordinates */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={`name-${mode}`} className={labelClass}>
            Full Name *
          </label>
          <input
            id={`name-${mode}`}
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`phone-${mode}`} className={labelClass}>
            Telephone or WhatsApp *
          </label>
          <input
            id={`phone-${mode}`}
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+971 / +91 ..."
            className={inputClass}
          />
        </div>
      </div>

      <div className={`mt-6 grid grid-cols-1 gap-6 ${isDossier ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        <div className={isDossier ? 'sm:col-span-1' : ''}>
          <label htmlFor={`email-${mode}`} className={labelClass}>
            Email Address *
          </label>
          <input
            id={`email-${mode}`}
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@domain.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`date-${mode}`} className={labelClass}>
            Preferred Date
          </label>
          <input
            id={`date-${mode}`}
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className={inputClass}
          />
        </div>

        {isDossier && (
          <div>
            <label htmlFor={`window-${mode}`} className={labelClass}>
              Preferred Time
            </label>
            <select
              id={`window-${mode}`}
              value={preferredWindow}
              onChange={(e) => setPreferredWindow(e.target.value as TimeWindow)}
              className={selectClass}
            >
              {TIME_WINDOWS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 03 · Tailoring Focus */}
      <div className="mt-7">
        <label htmlFor={`service-${mode}`} className={labelClass}>
          {mode === 'appointment' ? 'Tailoring Focus *' : 'Interested Service *'}
        </label>

        {isDossier ? (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Tailoring Focus">
            {APPOINTMENT_REQUIREMENTS.map((reqOpt) => {
              const active = service === reqOpt
              return (
                <button
                  key={reqOpt}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setService(reqOpt)}
                  className={`cursor-pointer border px-3 py-2.5 text-left text-[11px] transition-colors ${
                    active
                      ? 'border-[#3d2419] bg-[#3d2419] font-medium text-[#faf7f2]'
                      : 'border-[#dfd1c2] bg-[#faf7f2] text-[#5c4337] hover:border-[#3d2419]/50 hover:text-[#3d2419]'
                  }`}
                >
                  {reqOpt}
                </button>
              )
            })}
          </div>
        ) : (
          <select
            id={`service-${mode}`}
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={selectClass}
          >
            {(mode === 'appointment' ? APPOINTMENT_REQUIREMENTS : SERVICES_LIST).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* 04 · Sartorial Notes */}
      <div className="mt-7">
        <label htmlFor={`msg-${mode}`} className={labelClass}>
          Sartorial Notes
        </label>
        <textarea
          id={`msg-${mode}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Occasion, timeline, cloth weights to bring, or sizing notes..."
          className={`${inputClass} resize-none`}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 border border-red-800/30 bg-red-50 px-4 py-3 text-[13px] text-red-900"
        >
          {error}
        </div>
      )}

      <div className="mt-9 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={submitting}
            className={
              isRunway
                ? 'flex-1 cursor-pointer border-0 bg-[#14110f] px-7 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[#fbf9f5] transition-colors duration-300 hover:bg-[#a88a4e] disabled:opacity-50'
                : 'inline-flex flex-1 cursor-pointer items-center justify-center gap-3 border border-[#3d2419] bg-[#3d2419] px-7 py-4 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#faf7f2] transition-colors duration-300 hover:border-[#24140d] hover:bg-[#24140d] disabled:opacity-50'
            }
          >
            <span>
              {submitting
                ? 'Recording Request...'
                : mode === 'product'
                ? 'Submit Product Enquiry'
                : 'Arrange Your Private Appointment'}
            </span>
            {!submitting && <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
          </button>

          <WhatsAppEnquiryButton
            label="WhatsApp Concierge"
            location={location}
            service={service}
            productName={productName || undefined}
            productSlug={productSlug || undefined}
            variant="outline"
            className={
              isRunway
                ? 'border-[#d6cfc3] bg-[#fbf9f5] text-[#14110f] hover:border-[#14110f] hover:bg-[#fbf9f5]'
                : 'border-[#dfd1c2] bg-white text-[#3d2419] hover:border-[#3d2419]'
            }
          />
        </div>

        <p className="text-[11px] leading-relaxed text-[#85746a]">
          Not store-based: once your booking is confirmed, our tailors visit your home, office,
          or hotel with curated cloths to craft your garment around you.
        </p>
      </div>
    </form>
  )
}
