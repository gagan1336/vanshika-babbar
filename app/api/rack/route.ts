import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { listRackLooks, updateRackLook } from '@/lib/rack-db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const includeAll = searchParams.get('all') === '1'
  let allowInactive = false
  if (includeAll) {
    const session = await getServerSession()
    allowInactive = Boolean(session)
  }
  return NextResponse.json({ looks: listRackLooks(allowInactive) })
}

export async function PATCH(request: Request) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Only House Leadership (Admin) may modify Rack Looks.' },
      { status: 403 }
    )
  }

  try {
    const body = (await request.json()) as Record<string, unknown>
    const id = String(body.id || '')
    if (!id) {
      return NextResponse.json({ error: 'Missing look id.' }, { status: 400 })
    }

    const updated = updateRackLook(id, {
      name: typeof body.name === 'string' ? body.name.trim().slice(0, 120) : undefined,
      tagline: typeof body.tagline === 'string' ? body.tagline.trim().slice(0, 200) : undefined,
      vanshikaNote:
        typeof body.vanshikaNote === 'string'
          ? body.vanshikaNote.trim().slice(0, 240)
          : undefined,
      sortOrder:
        typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
          ? Math.round(body.sortOrder)
          : undefined,
      featured: typeof body.featured === 'boolean' ? body.featured : undefined,
      active: typeof body.active === 'boolean' ? body.active : undefined,
      inStock: typeof body.inStock === 'boolean' ? body.inStock : undefined,
    })

    if (!updated) {
      return NextResponse.json({ error: 'Look not found.' }, { status: 404 })
    }

    return NextResponse.json({ look: updated, looks: listRackLooks(true) })
  } catch {
    return NextResponse.json({ error: 'Failed to update Rack look.' }, { status: 500 })
  }
}
