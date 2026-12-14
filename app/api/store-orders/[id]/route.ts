import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import {
  STORE_PAYMENT_STATUSES,
  STORE_REFUND_STATUSES,
  type StorePaymentStatus,
  type StoreRefundStatus,
} from '@/lib/brand-config'
import {
  computeRevenueAttributionSummary,
  generateInvoiceCode,
  getRevenueAttributionSummary,
  listLeads,
  normalizeStorePaymentStatus,
  sheetRowToLead,
  sheetRowToStoreOrder,
  updateStoreOrder,
} from '@/lib/db'
import { isGoogleSheetsConfigured, readSheetRows, updateSheetRow } from '@/lib/sheets-sync'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Only House Leadership (Admin) may verify calls, update requests, or issue invoices.' },
      { status: 403 }
    )
  }

  const { id } = await context.params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: 'Invalid request ID' }, { status: 400 })
  }

  try {
    const body = (await request.json()) as Record<string, unknown>

    let paymentStatus: StorePaymentStatus | undefined
    if (typeof body.paymentStatus === 'string') {
      const normalized = normalizeStorePaymentStatus(body.paymentStatus)
      if (!STORE_PAYMENT_STATUSES.includes(normalized)) {
        return NextResponse.json({ error: 'Invalid request status' }, { status: 400 })
      }
      paymentStatus = normalized
    }

    let refundStatus: StoreRefundStatus | undefined
    if (typeof body.refundStatus === 'string') {
      if (!STORE_REFUND_STATUSES.includes(body.refundStatus as StoreRefundStatus)) {
        return NextResponse.json({ error: 'Invalid cancellation / refund status' }, { status: 400 })
      }
      refundStatus = body.refundStatus as StoreRefundStatus
    }

    const notes = typeof body.notes === 'string' ? body.notes.slice(0, 2000) : undefined
    const issueInvoice = Boolean(body.issueInvoice)
    const now = new Date().toISOString()

    let invoiceNumber: string | undefined =
      typeof body.invoiceNumber === 'string' && body.invoiceNumber.trim()
        ? body.invoiceNumber.trim().slice(0, 60)
        : undefined
    let invoiceIssuedAt: string | undefined

    if (issueInvoice) {
      if (!invoiceNumber) invoiceNumber = generateInvoiceCode()
      invoiceIssuedAt = now
      if (!paymentStatus || paymentStatus === 'Pending Confirmation Call') {
        paymentStatus = 'Confirmed · Invoice Issued'
      }
    }

    const updated = updateStoreOrder(numericId, {
      paymentStatus,
      refundStatus,
      notes,
      invoiceNumber,
      invoiceIssuedAt,
    })

    const requestCode =
      updated?.orderCode ||
      (typeof body.orderCode === 'string' ? body.orderCode.trim().slice(0, 80) : '')

    if (isGoogleSheetsConfigured() && requestCode) {
      await updateSheetRow('Collection_Requests', 'requestId', requestCode, {
        updatedAt: now,
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(refundStatus ? { refundStatus } : {}),
        ...(notes !== undefined ? { notes } : {}),
        ...(invoiceNumber ? { invoiceNumber } : {}),
        ...(invoiceIssuedAt ? { invoiceIssuedAt } : {}),
      })
    }

    if (!updated && (!isGoogleSheetsConfigured() || !requestCode)) {
      return NextResponse.json({ error: 'Collection request not found' }, { status: 404 })
    }

    let revenueSummary = getRevenueAttributionSummary()
    let returnedOrder = updated

    if (isGoogleSheetsConfigured()) {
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
        revenueSummary = computeRevenueAttributionSummary(orders, leads)
        if (!returnedOrder && requestCode) {
          returnedOrder = orders.find((o) => o.orderCode === requestCode) || null
        }
      }
    }

    return NextResponse.json({
      order: returnedOrder,
      revenueSummary,
    })
  } catch {
    return NextResponse.json({ error: 'Unable to update collection request.' }, { status: 500 })
  }
}
