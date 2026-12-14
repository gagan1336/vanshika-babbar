import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import {
  ATELIER_REQUEST_STATUSES,
  PAYMENT_STATUSES,
  type AtelierRequestStatus,
  type PaymentStatus,
} from '@/lib/brand-config'
import { generateInvoiceCode } from '@/lib/db'
import { sheetRowToAtelierOrder, updateAtelierOrder } from '@/lib/atelier-db'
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
      { error: 'Only House Leadership (Admin) may verify calls or issue bespoke invoices.' },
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

    let status: AtelierRequestStatus | undefined
    if (typeof body.status === 'string') {
      if (!ATELIER_REQUEST_STATUSES.includes(body.status as AtelierRequestStatus)) {
        return NextResponse.json({ error: 'Invalid request status' }, { status: 400 })
      }
      status = body.status as AtelierRequestStatus
    }

    let verifiedPaymentStatus: PaymentStatus | undefined
    if (typeof body.verifiedPaymentStatus === 'string') {
      if (!PAYMENT_STATUSES.includes(body.verifiedPaymentStatus as PaymentStatus)) {
        return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 })
      }
      verifiedPaymentStatus = body.verifiedPaymentStatus as PaymentStatus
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
      if (!status || status === 'Pending Confirmation Call') {
        status = 'Call Confirmed · Invoice Issued'
      }
    }

    const updated = updateAtelierOrder(numericId, {
      status,
      verifiedPaymentStatus,
      invoiceNumber,
      invoiceIssuedAt,
      notes,
    })

    const requestCode =
      updated?.orderCode ||
      (typeof body.orderCode === 'string' ? body.orderCode.trim().slice(0, 80) : '')

    if (isGoogleSheetsConfigured() && requestCode) {
      await updateSheetRow('Custom_Suit_Requests', 'requestId', requestCode, {
        updatedAt: now,
        ...(status ? { status } : {}),
        ...(verifiedPaymentStatus ? { verifiedPaymentStatus } : {}),
        ...(notes !== undefined ? { notes } : {}),
        ...(invoiceNumber ? { invoiceNumber } : {}),
        ...(invoiceIssuedAt ? { invoiceIssuedAt } : {}),
      })
    }

    if (!updated && (!isGoogleSheetsConfigured() || !requestCode)) {
      return NextResponse.json({ error: 'Custom suit request not found' }, { status: 404 })
    }

    let returnedOrder = updated
    if (!returnedOrder && isGoogleSheetsConfigured() && requestCode) {
      const sheetRows = await readSheetRows('Custom_Suit_Requests')
      if (sheetRows !== null) {
        const mapped = sheetRows
          .map((r, i) => sheetRowToAtelierOrder(r, i + 1))
          .filter((o): o is NonNullable<typeof o> => Boolean(o))
        returnedOrder = mapped.find((o) => o.orderCode === requestCode) || null
      }
    }

    return NextResponse.json({ order: returnedOrder })
  } catch {
    return NextResponse.json({ error: 'Unable to update custom suit request.' }, { status: 500 })
  }
}
