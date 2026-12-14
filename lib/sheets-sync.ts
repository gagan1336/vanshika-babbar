/**
 * Lightweight Google Sheets persistence bridge using a Google Apps Script Web App webhook.
 *
 * When `GOOGLE_SHEETS_WEBHOOK_URL` is configured, all Customer Requests (Collection,
 * Custom Suits, Leads, Saved Designs) append/update rows in Google Sheets and `/admin`
 * reads live rows back directly from Google Sheets (working statelessly on Vercel free tier).
 * When unset (local development without env vars), calls no-op cleanly and SQLite serves alone.
 */

export type SheetTabName =
  | 'Collection_Requests'
  | 'Custom_Suit_Requests'
  | 'Leads'
  | 'Saved_Designs'

const SHEETS_TIMEOUT_MS = 6500

export function isGoogleSheetsConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim())
}

function getEndpoint(): { url: string; secret: string } | null {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()
  if (!url) return null
  return {
    url,
    secret: process.env.GOOGLE_SHEETS_SECRET?.trim() || '',
  }
}

async function postSheetAction(payload: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const cfg = getEndpoint()
  if (!cfg) return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), SHEETS_TIMEOUT_MS)
  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        ...(cfg.secret ? { secret: cfg.secret } : {}),
      }),
      redirect: 'follow',
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!res.ok) return null
    const text = await res.text()
    try {
      return JSON.parse(text) as Record<string, unknown>
    } catch {
      return { ok: true }
    }
  } catch (err) {
    console.warn('[sheets-sync] POST failed:', err instanceof Error ? err.message : String(err))
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function appendSheetRow(
  sheet: SheetTabName,
  row: Record<string, string | number | boolean | null | undefined>
): Promise<boolean> {
  const res = await postSheetAction({ action: 'append', sheet, row })
  return Boolean(res && res.ok !== false)
}

export async function updateSheetRow(
  sheet: SheetTabName,
  keyColumn: string,
  keyValue: string,
  updates: Record<string, string | number | boolean | null | undefined>
): Promise<boolean> {
  const res = await postSheetAction({
    action: 'update',
    sheet,
    keyColumn,
    keyValue,
    updates,
  })
  return Boolean(res && res.ok !== false)
}

export async function readSheetRows<T = Record<string, string>>(sheet: SheetTabName): Promise<T[] | null> {
  const cfg = getEndpoint()
  if (!cfg) return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), SHEETS_TIMEOUT_MS)
  try {
    const url = new URL(cfg.url)
    url.searchParams.set('action', 'read')
    url.searchParams.set('sheet', sheet)
    if (cfg.secret) url.searchParams.set('secret', cfg.secret)

    const res = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = (await res.json()) as { ok?: boolean; rows?: T[] }
    if (!data || data.ok === false || !Array.isArray(data.rows)) return null
    return data.rows
  } catch (err) {
    console.warn('[sheets-sync] READ failed:', err instanceof Error ? err.message : String(err))
    return null
  } finally {
    clearTimeout(timer)
  }
}
