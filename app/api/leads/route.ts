import { NextResponse } from 'next/server'
import { createLead, leadToSheetRow, listLeads, sheetRowToLead, type LeadFilters } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { SERVICES_LIST } from '@/lib/brand-config'
import { appendSheetRow, isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'

function filterLeadsArray(leads: ReturnType<typeof listLeads>, filters: LeadFilters) {
  return leads.filter((l) => {
    if (filters.location && filters.location !== 'All' && l.location !== filters.location) return false
    if (filters.source && filters.source !== 'All' && l.source !== filters.source) return false
    if (filters.status && filters.status !== 'All' && l.status !== filters.status) return false
    const day = l.createdAt.slice(0, 10)
    if (filters.dateFrom && day < filters.dateFrom) return false
    if (filters.dateTo && day > filters.dateTo) return false
    if (filters.search) {
      const q = filters.search.trim().toLowerCase()
      const hay = `${l.leadCode} ${l.name} ${l.email} ${l.phone} ${l.service} ${l.productName || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return ''
  return val.trim().slice(0, maxLen)
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>

    const name = cleanStr(body.name, 120)
    const phone = cleanStr(body.phone, 40)
    const email = cleanStr(body.email, 160)
    const locationRaw = cleanStr(body.location, 20)
    const serviceRaw = cleanStr(body.service, 100)
    const preferredDate = cleanStr(body.preferredDate, 30)
    const message = cleanStr(body.message, 2000)
    const source = cleanStr(body.source, 60) || 'website_form'
    const sourcePage = cleanStr(body.sourcePage, 200) || '/'
    const productSlug = cleanStr(body.productSlug, 120)
    const productName = cleanStr(body.productName, 160)
    const designCode = cleanStr(body.designCode, 40)
    const utmSource = cleanStr(body.utmSource, 120)
    const utmMedium = cleanStr(body.utmMedium, 120)
    const utmCampaign = cleanStr(body.utmCampaign, 160)
    const utmContent = cleanStr(body.utmContent, 160)
    const utmTerm = cleanStr(body.utmTerm, 160)
    const referrer = cleanStr(body.referrer, 300)

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Please provide your full name.' },
        { status: 400 }
      )
    }
    if (phone.length < 6) {
      return NextResponse.json(
        { error: 'Please provide a valid phone or WhatsApp number.' },
        { status: 400 }
      )
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      )
    }
    if (locationRaw !== 'Dubai' && locationRaw !== 'Delhi') {
      return NextResponse.json(
        { error: 'Please select Dubai or Delhi as your preferred location.' },
        { status: 400 }
      )
    }

    const service = (SERVICES_LIST as readonly string[]).includes(serviceRaw)
      ? serviceRaw
      : serviceRaw || 'General Consultation'

    const created = createLead({
      name,
      phone,
      email,
      location: locationRaw,
      service,
      preferredDate: preferredDate || null,
      message,
      source,
      sourcePage,
      productSlug: productSlug || null,
      productName: productName || null,
      designCode: designCode || null,
      utmSource: utmSource || null,
      utmMedium: utmMedium || null,
      utmCampaign: utmCampaign || null,
      utmContent: utmContent || null,
      utmTerm: utmTerm || null,
      referrer: referrer || null,
    })

    if (isGoogleSheetsConfigured()) {
      await appendSheetRow('Leads', leadToSheetRow(created))
    }

    return NextResponse.json(
      {
        success: true,
        leadCode: created.leadCode,
        createdAt: created.createdAt,
        location: created.location,
        service: created.service,
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json(
      { error: 'Unable to submit enquiry right now. Please try again.' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const filters: LeadFilters = {
    location: searchParams.get('location') || undefined,
    source: searchParams.get('source') || undefined,
    status: searchParams.get('status') || undefined,
    dateFrom: searchParams.get('dateFrom') || undefined,
    dateTo: searchParams.get('dateTo') || undefined,
    search: searchParams.get('search') || undefined,
  }

  if (isGoogleSheetsConfigured()) {
    const sheetRows = await readSheetRows('Leads')
    if (sheetRows !== null) {
      const mapped = sheetRows.map((r, i) => sheetRowToLead(r, i + 1))
      return NextResponse.json({
        leads: filterLeadsArray(mapped, filters),
        storageMode: 'google_sheets',
      })
    }
  }

  const leads = listLeads(filters)
  return NextResponse.json({ leads, storageMode: 'local_sqlite' })
}
