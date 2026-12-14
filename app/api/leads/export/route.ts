import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { listLeads, sanitizeCsvCell, sheetRowToLead } from '@/lib/db'
import { isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'

export async function GET(request: Request) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const filters = {
    location: searchParams.get('location') || undefined,
    source: searchParams.get('source') || undefined,
    status: searchParams.get('status') || undefined,
    dateFrom: searchParams.get('dateFrom') || undefined,
    dateTo: searchParams.get('dateTo') || undefined,
    search: searchParams.get('search') || undefined,
  }

  let leads = listLeads(filters)
  if (isGoogleSheetsConfigured()) {
    const rows = await readSheetRows('Leads')
    if (rows !== null) {
      leads = rows
        .map((r, i) => sheetRowToLead(r, i + 1))
        .filter((l) => {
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
  }

  const headers = [
    'Lead ID',
    'Enquiry Date (UTC)',
    'Status',
    'Location',
    'Service',
    'Name',
    'Phone',
    'Email',
    'Preferred Date',
    'Source',
    'Source Page',
    'Product',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
    'UTM Content',
    'UTM Term',
    'Referrer',
    'Message',
    'Internal Notes',
    'Consultation Outcome',
    'Verified Payment Status',
    'Verified Sale Amount',
  ]

  const rows = leads.map((lead) =>
    [
      lead.leadCode,
      lead.createdAt,
      lead.status,
      lead.location,
      lead.service,
      lead.name,
      lead.phone,
      lead.email,
      lead.preferredDate || '',
      lead.source,
      lead.sourcePage,
      lead.productName || '',
      lead.utmSource || '',
      lead.utmMedium || '',
      lead.utmCampaign || '',
      lead.utmContent || '',
      lead.utmTerm || '',
      lead.referrer || '',
      lead.message,
      lead.internalNotes,
      lead.consultationOutcome,
      lead.verifiedPaymentStatus,
      lead.verifiedSaleAmount || '',
    ]
      .map(sanitizeCsvCell)
      .join(',')
  )

  const csv = [headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n')
  const stamp = new Date().toISOString().slice(0, 10)

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="vanshika-babbar-leads-${stamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
