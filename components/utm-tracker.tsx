'use client'

import { useEffect } from 'react'

export interface UtmAttribution {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent: string
  utmTerm: string
  referrer: string
}

const STORAGE_KEY = 'vb_attribution_v1'

export function getStoredAttribution(): UtmAttribution {
  if (typeof window === 'undefined') {
    return {
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      utmContent: '',
      utmTerm: '',
      referrer: '',
    }
  }
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as UtmAttribution
    }
  } catch {
    // ignore storage errors
  }
  return {
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
    referrer: document.referrer || '',
  }
}

export function UtmTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const current = getStoredAttribution()

      const utmSource = params.get('utm_source') || current.utmSource
      const utmMedium = params.get('utm_medium') || current.utmMedium
      const utmCampaign = params.get('utm_campaign') || current.utmCampaign
      const utmContent = params.get('utm_content') || current.utmContent
      const utmTerm = params.get('utm_term') || current.utmTerm
      const referrer = current.referrer || document.referrer || ''

      const next: UtmAttribution = {
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        referrer,
      }
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
  }, [])

  return null
}
