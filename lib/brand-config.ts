export const BRAND = {
  name: 'Vanshika Babbar',
  monogram: 'VB',
  tagline: 'Bespoke Tailoring & Personal Styling',
  heritageLine: 'Over 50 Years of Family Tailoring Heritage · Dubai & Delhi',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://vanshikababbar.com',
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, ''),
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  paymentGatewayConfigured: Boolean(
    process.env.STRIPE_SECRET_KEY || process.env.RAZORPAY_KEY_ID
  ),
  locations: {
    Dubai: {
      city: 'Dubai',
      country: 'United Arab Emirates',
      label: 'Dubai, UAE',
      address:
        process.env.NEXT_PUBLIC_DUBAI_ADDRESS ||
        'Visiting Bespoke Service · We come to your residence, office, or hotel across Dubai',
      isPlaceholder: !process.env.NEXT_PUBLIC_DUBAI_ADDRESS,
      hours: 'By confirmed appointment · Doorstep service',
    },
    Delhi: {
      city: 'Delhi',
      country: 'India',
      label: 'Delhi, India',
      address:
        process.env.NEXT_PUBLIC_DELHI_ADDRESS ||
        'Visiting Bespoke Service · We come to your residence or office across New Delhi',
      isPlaceholder: !process.env.NEXT_PUBLIC_DELHI_ADDRESS,
      hours: 'By confirmed appointment · Doorstep service',
    },
  },
} as const

export type AtelierLocation = keyof typeof BRAND.locations

export const APPOINTMENT_REQUIREMENTS = [
  'Bespoke Suit',
  'Custom Design',
  'Business Styling',
  'Formalwear',
  'Personal Wardrobe Styling',
  'Other',
] as const

export const SERVICES_LIST = [
  ...APPOINTMENT_REQUIREMENTS,
  'Bespoke Suits',
  'Personal Styling',
  'Personalised Wardrobe Recommendations',
  'Product Enquiry',
  'General Consultation',
] as const

export type ServiceOption = (typeof SERVICES_LIST)[number]

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Appointment Confirmed',
  'Consultation Completed',
  'Converted',
  'Lost',
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const PAYMENT_STATUSES = [
  'Not Applicable',
  'Unpaid',
  'Deposit Received',
  'Paid in Full',
] as const

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const STORE_PAYMENT_STATUSES = [
  'Pending Confirmation Call',
  'Confirmed · Invoice Issued',
  'Paid',
  'Refunded',
] as const

export type StorePaymentStatus = (typeof STORE_PAYMENT_STATUSES)[number]

export const ATELIER_REQUEST_STATUSES = [
  'Pending Confirmation Call',
  'Call Confirmed · Invoice Issued',
  'In Tailoring',
  'Completed / Delivered',
  'Cancelled',
] as const

export type AtelierRequestStatus = (typeof ATELIER_REQUEST_STATUSES)[number]

export const STORE_REFUND_STATUSES = [
  'None',
  'Partial Refund',
  'Refunded',
  'Cancelled',
] as const

export type StoreRefundStatus = (typeof STORE_REFUND_STATUSES)[number]

export function buildWhatsAppMessage({
  context,
  location,
  productName,
  service,
  leadCode,
}: {
  context?: string
  location?: string
  productName?: string
  service?: string
  leadCode?: string
}) {
  const parts = ['Hello Vanshika Babbar Atelier,']
  if (productName) {
    parts.push(`I would like to enquire regarding: ${productName}.`)
  } else if (service) {
    parts.push(`I would like to arrange a consultation for ${service}.`)
  } else if (context) {
    parts.push(context)
  } else {
    parts.push('I would like to enquire regarding bespoke tailoring and personal styling.')
  }
  if (location) {
    parts.push(`Preferred location: ${location}.`)
  }
  if (leadCode) {
    parts.push(`Reference ID: ${leadCode}.`)
  }
  return parts.join(' ')
}

export function getWhatsAppDirectUrl(message: string): string | null {
  if (!BRAND.whatsappNumber) return null
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`
}
