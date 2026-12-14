import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { sheetRowToLead, updateLead } from '@/lib/db'
import {
  LEAD_STATUSES,
  PAYMENT_STATUSES,
  type LeadStatus,
  type PaymentStatus,
} from '@/lib/brand-config'
import { isGoogleSheetsConfigured, readSheetRows, updateSheetRow } from '@/lib/sheets-sync'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: 'Invalid lead ID' }, { status: 400 })
  }

  try {
    const body = (await request.json()) as Record<string, unknown>

    let status: LeadStatus | undefined
    if (typeof body.status === 'string') {
      if (!LEAD_STATUSES.includes(body.status as LeadStatus)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
      }
      status = body.status as LeadStatus
    }

    const internalNotes =
      typeof body.internalNotes === 'string'
        ? body.internalNotes.slice(0, 4000)
        : undefined
    const consultationOutcome =
      typeof body.consultationOutcome === 'string'
        ? body.consultationOutcome.slice(0, 1000)
        : undefined

    const allowFinancialVerification = session.role === 'admin'
    let verifiedSaleAmount: string | null | undefined
    let verifiedPaymentStatus: PaymentStatus | undefined

    if (allowFinancialVerification) {
      if (body.verifiedSaleAmount !== undefined) {
        verifiedSaleAmount =
          typeof body.verifiedSaleAmount === 'string' && body.verifiedSaleAmount.trim()
            ? body.verifiedSaleAmount.trim().slice(0, 80)
            : null
      }
      if (typeof body.verifiedPaymentStatus === 'string') {
        if (!PAYMENT_STATUSES.includes(body.verifiedPaymentStatus as PaymentStatus)) {
          return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 })
        }
        verifiedPaymentStatus = body.verifiedPaymentStatus as PaymentStatus
      }
    }

    const updated = updateLead(
      numericId,
      {
        status,
        internalNotes,
        consultationOutcome,
        verifiedSaleAmount,
        verifiedPaymentStatus,
      },
      allowFinancialVerification
    )

    const leadCode =
      updated?.leadCode ||
      (typeof body.leadCode === 'string' ? body.leadCode.trim().slice(0, 60) : '')
    const now = new Date().toISOString()

    if (isGoogleSheetsConfigured() && leadCode) {
      await updateSheetRow('Leads', 'leadCode', leadCode, {
        updatedAt: now,
        ...(status ? { status } : {}),
        ...(internalNotes !== undefined ? { internalNotes } : {}),
        ...(consultationOutcome !== undefined ? { consultationOutcome } : {}),
        ...(allowFinancialVerification && verifiedSaleAmount !== undefined
          ? { verifiedSaleAmount: verifiedSaleAmount || '' }
          : {}),
        ...(allowFinancialVerification && verifiedPaymentStatus
          ? { verifiedPaymentStatus }
          : {}),
      })
    }

    if (!updated && (!isGoogleSheetsConfigured() || !leadCode)) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    let returnedLead = updated
    if (!returnedLead && isGoogleSheetsConfigured() && leadCode) {
      const sheetRows = await readSheetRows('Leads')
      if (sheetRows !== null) {
        const mapped = sheetRows.map((r, i) => sheetRowToLead(r, i + 1))
        returnedLead = mapped.find((l) => l.leadCode === leadCode) || null
      }
    }

    return NextResponse.json({ lead: returnedLead })
  } catch {
    return NextResponse.json({ error: 'Unable to update lead' }, { status: 500 })
  }
}
