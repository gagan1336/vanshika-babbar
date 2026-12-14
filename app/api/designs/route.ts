import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import {
  listAtelierFabrics,
  listAtelierGarments,
  listAtelierOptions,
  listSavedDesigns,
  saveAtelierDesign,
  savedDesignToSheetRow,
  sheetRowToSavedDesign,
} from '@/lib/atelier-db'
import { computeDesignPricing, validateAndNormalizeDesign } from '@/lib/atelier-engine'
import { generateSuitSnapshotSvg } from '@/lib/atelier-snapshot'
import type { SuitDesignState } from '@/lib/atelier-types'
import { appendSheetRow, isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (isGoogleSheetsConfigured()) {
    const sheetRows = await readSheetRows('Saved_Designs')
    if (sheetRows !== null) {
      const designs = sheetRows
        .map((r, i) => sheetRowToSavedDesign(r, i + 1))
        .filter((d): d is NonNullable<typeof d> => Boolean(d))
      return NextResponse.json({ designs, storageMode: 'google_sheets' })
    }
  }

  return NextResponse.json({ designs: listSavedDesigns(), storageMode: 'local_sqlite' })
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const rawDesign = body.design as SuitDesignState | undefined
    if (!rawDesign || typeof rawDesign !== 'object') {
      return NextResponse.json({ error: 'Missing suit design payload.' }, { status: 400 })
    }

    const garments = listAtelierGarments(false)
    const fabrics = listAtelierFabrics(false)
    const options = listAtelierOptions(false)

    const { design, notices } = validateAndNormalizeDesign(rawDesign, garments, fabrics)
    const pricing = computeDesignPricing(design, garments, fabrics, options)
    const fabric = fabrics.find((f) => f.id === design.fabricId)
    const garment = garments.find((g) => g.code === design.garment)
    const snapshotSvg = generateSuitSnapshotSvg(design, fabric)

    const title =
      typeof body.title === 'string' && body.title.trim()
        ? body.title.trim().slice(0, 120)
        : `${garment?.name || 'Bespoke Commission'} · ${fabric?.name || 'Atelier Cloth'}`

    const saved = saveAtelierDesign({
      title,
      design,
      priceInr: pricing.totalInr,
      priceAed: pricing.totalAed,
      snapshotSvg,
      clientName: typeof body.clientName === 'string' ? body.clientName.trim().slice(0, 120) : null,
      clientEmail: typeof body.clientEmail === 'string' ? body.clientEmail.trim().slice(0, 160) : null,
      clientPhone: typeof body.clientPhone === 'string' ? body.clientPhone.trim().slice(0, 40) : null,
    })

    if (isGoogleSheetsConfigured()) {
      await appendSheetRow('Saved_Designs', savedDesignToSheetRow(saved))
    }

    return NextResponse.json(
      {
        designCode: saved.designCode,
        sharePath: `/design/${saved.designCode}`,
        design: saved.design,
        pricing,
        notices,
        saved,
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Unable to save bespoke design.' }, { status: 500 })
  }
}
