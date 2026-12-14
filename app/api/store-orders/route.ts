import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import {
  computeRevenueAttributionSummary,
  createLead,
  createStoreOrder,
  getProductBySlug,
  getRevenueAttributionSummary,
  leadToSheetRow,
  listLeads,
  listStoreOrders,
  sheetRowToLead,
  sheetRowToStoreOrder,
  storeOrderToSheetRow,
  type StoreOrderItem,
} from '@/lib/db'
import { appendSheetRow, isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function cleanStr(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const sheetsConfigured = isGoogleSheetsConfigured()
  if (sheetsConfigured) {
    const [sheetOrders, sheetLeads] = await Promise.all([
      readSheetRows('Collection_Requests'),
      readSheetRows('Leads'),
    ])
    if (sheetOrders !== null) {
      const orders = sheetOrders.map((r, i) => sheetRowToStoreOrder(r, i + 1))
      const leads =
        sheetLeads !== null
          ? sheetLeads.map((r, i) => sheetRowToLead(r, i + 1))
          : listLeads()
      return NextResponse.json({
        orders,
        revenueSummary: computeRevenueAttributionSummary(orders, leads),
        storageMode: 'google_sheets',
      })
    }
  }

  return NextResponse.json({
    orders: listStoreOrders(),
    revenueSummary: getRevenueAttributionSummary(),
    storageMode: 'local_sqlite',
  })
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>

    const customerName = cleanStr(body.customerName, 120)
    const customerPhone = cleanStr(body.customerPhone, 40)
    const customerEmail = cleanStr(body.customerEmail, 160)
    const location = body.location === 'Delhi' ? 'Delhi' : 'Dubai'
    const shippingAddress = cleanStr(body.shippingAddress, 400)
    const notes = cleanStr(body.notes, 1500)
    const discountCode = cleanStr(body.discountCode, 40) || null
    const orderSource = cleanStr(body.orderSource, 60) || 'direct_store'
    const sourcePage = cleanStr(body.sourcePage, 200) || '/collections'
    const utmSource = cleanStr(body.utmSource, 120) || null
    const utmMedium = cleanStr(body.utmMedium, 120) || null
    const utmCampaign = cleanStr(body.utmCampaign, 160) || null

    if (customerName.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 })
    }
    if (customerPhone.length < 6) {
      return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 })
    }
    if (!EMAIL_RE.test(customerEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const rawItems = Array.isArray(body.items) ? body.items : []
    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'Your store bag is empty.' }, { status: 400 })
    }

    // Recompute all prices cleanly server-side from catalogue
    const verifiedItems: StoreOrderItem[] = []
    let subtotal = 0
    let currency: 'AED' | 'INR' | 'USD' = 'AED'

    for (const raw of rawItems) {
      if (!raw || typeof raw !== 'object') continue
      const row = raw as Record<string, unknown>
      const slug = cleanStr(row.slug, 120)
      const size = cleanStr(row.size, 40) || 'Standard'
      const qtyRaw = Number(row.qty)
      const qty = Number.isInteger(qtyRaw) && qtyRaw >= 1 && qtyRaw <= 20 ? qtyRaw : 1
      const customNote = cleanStr(row.customNote, 320) || undefined

      const dbProd = getProductBySlug(slug)
      if (!dbProd) {
        return NextResponse.json({ error: `Product not found: ${slug}` }, { status: 400 })
      }

      currency = dbProd.currency
      const unitPrice = dbProd.priceAmount
      const lineTotal = unitPrice !== null ? unitPrice * qty : null
      if (lineTotal !== null) {
        subtotal += lineTotal
      }

      verifiedItems.push({
        slug: dbProd.slug,
        name: dbProd.name,
        category: dbProd.category,
        size,
        qty,
        unitPrice,
        lineTotal,
        currency: dbProd.currency,
        customNote,
      })
    }

    const itemsSummary = verifiedItems
      .map(
        (it) =>
          `${it.qty}x ${it.name} (Size ${it.size}${it.customNote ? ` · ${it.customNote}` : ''})`
      )
      .join(' | ')

    // Auto-create CRM Lead so every Collection request enters concierge confirmation-call queue
    const lead = createLead({
      name: customerName,
      phone: customerPhone,
      email: customerEmail,
      location,
      service: 'Product Enquiry',
      preferredDate: null,
      message: `[Collection Order Request · Items: ${itemsSummary}${
        shippingAddress ? ` · Address: ${shippingAddress}` : ''
      }] ${notes}`.trim(),
      source: 'collection_request',
      sourcePage,
      productSlug: verifiedItems[0]?.slug || null,
      productName: itemsSummary.slice(0, 150),
      utmSource,
      utmMedium,
      utmCampaign,
    })

    const order = createStoreOrder({
      customerName,
      customerPhone,
      customerEmail,
      location,
      shippingAddress,
      items: verifiedItems,
      discountCode,
      discountAmount: 0,
      subtotalAmount: subtotal,
      totalAmount: subtotal,
      currency,
      orderSource,
      sourcePage,
      utmSource,
      utmMedium,
      utmCampaign,
      notes,
      leadCode: lead.leadCode,
    })

    if (isGoogleSheetsConfigured()) {
      await Promise.allSettled([
        appendSheetRow('Collection_Requests', storeOrderToSheetRow(order)),
        appendSheetRow('Leads', {
          ...leadToSheetRow(lead),
          message: `[${order.orderCode}] ${lead.message}`,
        }),
      ])
    }

    return NextResponse.json(
      {
        order,
        requestId: order.orderCode,
        orderCode: order.orderCode,
        leadCode: lead.leadCode,
        paymentGatewayConfigured: false,
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Unable to record your order request right now.' }, { status: 500 })
  }
}
