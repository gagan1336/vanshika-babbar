import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { getAtelierEventCounts, recordAtelierEvent } from '@/lib/atelier-db'

const ALLOWED_EVENTS = new Set([
  'start_designing',
  'completed_design',
  'booked_fitting',
  'rack_scroll',
  'suit_selected',
  'hotspot_opened',
  'add_to_bag',
  'customise_clicked',
  'fitting_booked',
  'look_focused',
  'look_selected',
  'piece_added',
  'full_look_added',
  'bag_opened',
  'shortlist_downloaded',
  'fitting_clicked',
  'checkout_started',
])

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return NextResponse.json({ counts: getAtelierEventCounts() })
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const eventName = String(body.eventName || '')
    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ error: 'Invalid event name' }, { status: 400 })
    }
    recordAtelierEvent({
      eventName,
      designCode: typeof body.designCode === 'string' ? body.designCode.slice(0, 40) : null,
      location: typeof body.location === 'string' ? body.location.slice(0, 20) : null,
      utmSource: typeof body.utmSource === 'string' ? body.utmSource.slice(0, 120) : null,
      utmCampaign: typeof body.utmCampaign === 'string' ? body.utmCampaign.slice(0, 160) : null,
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to log event' }, { status: 500 })
  }
}
