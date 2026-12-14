import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { createLead, leadToSheetRow } from '@/lib/db'
import {
  atelierOrderToSheetRow,
  createAtelierOrder,
  listAtelierFabrics,
  listAtelierGarments,
  listAtelierOptions,
  listAtelierOrders,
  recordAtelierEvent,
  saveAtelierDesign,
  savedDesignToSheetRow,
  sheetRowToAtelierOrder,
} from '@/lib/atelier-db'
import { computeDesignPricing, validateAndNormalizeDesign } from '@/lib/atelier-engine'
import { generateSuitSnapshotSvg } from '@/lib/atelier-snapshot'
import type { SuitDesignState } from '@/lib/atelier-types'
import { appendSheetRow, isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (isGoogleSheetsConfigured()) {
    const sheetRows = await readSheetRows('Custom_Suit_Requests')
    if (sheetRows !== null) {
      const orders = sheetRows
        .map((r, i) => sheetRowToAtelierOrder(r, i + 1))
        .filter((o): o is NonNullable<typeof o> => Boolean(o))
      return NextResponse.json({ orders, storageMode: 'google_sheets' })
    }
  }

  return NextResponse.json({ orders: listAtelierOrders(), storageMode: 'local_sqlite' })
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const rawDesign = body.design as SuitDesignState | undefined
    if (!rawDesign || typeof rawDesign !== 'object') {
      return NextResponse.json({ error: 'Missing suit design configuration.' }, { status: 400 })
    }

    const clientName = typeof body.clientName === 'string' ? body.clientName.trim().slice(0, 120) : ''
    const clientPhone = typeof body.clientPhone === 'string' ? body.clientPhone.trim().slice(0, 40) : ''
    const clientEmail = typeof body.clientEmail === 'string' ? body.clientEmail.trim().slice(0, 160) : ''
    const location = body.location === 'Delhi' ? 'Delhi' : 'Dubai'
    const orderType =
      body.orderType === 'quote_request' || body.orderType === 'fitting_booking'
        ? body.orderType
        : 'cart_order'
    const currency = body.currency === 'AED' ? 'AED' : 'INR'
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : ''

    if (clientName.length < 2 || clientPhone.length < 6 || !EMAIL_RE.test(clientEmail)) {
      return NextResponse.json(
        { error: 'Please provide valid name, phone, and email details.' },
        { status: 400 }
      )
    }

    const garments = listAtelierGarments(false)
    const fabrics = listAtelierFabrics(false)
    const options = listAtelierOptions(false)

    const { design } = validateAndNormalizeDesign(rawDesign, garments, fabrics)
    const pricing = computeDesignPricing(design, garments, fabrics, options)
    const fabric = fabrics.find((f) => f.id === design.fabricId)
    const garment = garments.find((g) => g.code === design.garment)
    const snapshotSvg = generateSuitSnapshotSvg(design, fabric)

    let designCode =
      typeof body.designCode === 'string' && body.designCode.trim()
        ? body.designCode.trim().toUpperCase()
        : null
    let newlySavedDesign = null

    if (!designCode) {
      newlySavedDesign = saveAtelierDesign({
        title: `${garment?.name || 'Bespoke Commission'} · ${fabric?.name || ''}`,
        design,
        priceInr: pricing.totalInr,
        priceAed: pricing.totalAed,
        snapshotSvg,
        clientName,
        clientEmail,
        clientPhone,
      })
      designCode = newlySavedDesign.designCode
    }

    const lead = createLead({
      name: clientName,
      phone: clientPhone,
      email: clientEmail,
      location,
      service: orderType === 'quote_request' ? 'Product Enquiry' : 'Bespoke Suits',
      preferredDate: typeof body.preferredDate === 'string' ? body.preferredDate : null,
      message: `[Custom Suit ${orderType} · Design ${designCode} · Fit: ${design.fitMethod}] ${notes}`.trim(),
      source: `atelier_table_${orderType}`,
      sourcePage: '/design',
      productSlug: design.garment,
      productName: `${garment?.name || 'Bespoke Suit'} (${fabric?.name || design.fabricId})`,
      designCode,
      utmSource: typeof body.utmSource === 'string' ? body.utmSource : null,
      utmMedium: typeof body.utmMedium === 'string' ? body.utmMedium : null,
      utmCampaign: typeof body.utmCampaign === 'string' ? body.utmCampaign : null,
    })

    const order = createAtelierOrder({
      designCode,
      leadCode: lead.leadCode,
      design,
      snapshotSvg,
      orderType,
      fitMethod: design.fitMethod,
      location,
      clientName,
      clientPhone,
      clientEmail,
      notes,
      totalInr: pricing.totalInr,
      totalAed: pricing.totalAed,
      currency,
    })

    if (orderType === 'fitting_booking') {
      recordAtelierEvent({
        eventName: 'booked_fitting',
        designCode,
        location,
        utmSource: typeof body.utmSource === 'string' ? body.utmSource : null,
        utmCampaign: typeof body.utmCampaign === 'string' ? body.utmCampaign : null,
      })
    }

    if (isGoogleSheetsConfigured()) {
      const sheetTasks: Array<Promise<boolean>> = [
        appendSheetRow('Custom_Suit_Requests', atelierOrderToSheetRow(order)),
        appendSheetRow('Leads', {
          ...leadToSheetRow(lead),
          message: `[${order.orderCode}] ${lead.message}`,
        }),
      ]
      if (newlySavedDesign) {
        sheetTasks.push(appendSheetRow('Saved_Designs', savedDesignToSheetRow(newlySavedDesign)))
      }
      await Promise.allSettled(sheetTasks)
    }

    return NextResponse.json(
      {
        success: true,
        requestId: order.orderCode,
        orderCode: order.orderCode,
        leadCode: lead.leadCode,
        designCode,
        pricing,
        order,
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Unable to submit custom suit request.' }, { status: 500 })
  }
}
