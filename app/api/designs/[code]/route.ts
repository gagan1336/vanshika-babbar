import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { getSavedDesignByCode, sheetRowToSavedDesign } from '@/lib/atelier-db'
import { isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params
  let found = getSavedDesignByCode(code)
  if (!found && isGoogleSheetsConfigured()) {
    const rows = await readSheetRows('Saved_Designs')
    const match = rows?.find((r) => String(r.designCode || '').toUpperCase() === code.toUpperCase())
    if (match) {
      found = sheetRowToSavedDesign(match, 1)
    }
  }
  if (!found) {
    return NextResponse.json({ error: 'Saved design not found.' }, { status: 404 })
  }

  const session = await getServerSession()
  const savedDesign = session
    ? found
    : {
        ...found,
        clientName: null,
        clientEmail: null,
        clientPhone: null,
      }

  return NextResponse.json({ savedDesign })
}
