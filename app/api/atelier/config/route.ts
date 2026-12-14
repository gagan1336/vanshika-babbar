import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { getConfiguratorData } from '@/lib/configurator-loader'
import {
  listAtelierFabrics,
  listAtelierGarments,
  listAtelierOptions,
  listSignatureLooks,
  toggleSignatureLook,
  updateAtelierFabric,
  updateAtelierGarment,
  updateAtelierOption,
} from '@/lib/atelier-db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const includeAll = searchParams.get('all') === '1'
  let allowInactive = false

  if (includeAll) {
    const session = await getServerSession()
    allowInactive = Boolean(session)
  }

  return NextResponse.json({
    garments: listAtelierGarments(allowInactive),
    fabrics: listAtelierFabrics(allowInactive),
    options: listAtelierOptions(allowInactive),
    signatureLooks: listSignatureLooks(allowInactive),
    configurator: getConfiguratorData(),
  })
}

export async function PATCH(request: Request) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Only House Leadership (Admin) may edit Atelier Table CMS data.' },
      { status: 403 }
    )
  }

  try {
    const body = (await request.json()) as Record<string, unknown>
    const entity = String(body.entity || '')

    if (entity === 'garment') {
      updateAtelierGarment(String(body.code), {
        baseInr: Math.max(0, Math.round(Number(body.baseInr) || 0)),
        baseAed: Math.max(0, Math.round(Number(body.baseAed) || 0)),
        active: Boolean(body.active),
      })
    } else if (entity === 'fabric') {
      updateAtelierFabric(String(body.id), {
        mill: typeof body.mill === 'string' ? body.mill.trim().slice(0, 120) : undefined,
        priceInr: Math.max(0, Math.round(Number(body.priceInr) || 0)),
        priceAed: Math.max(0, Math.round(Number(body.priceAed) || 0)),
        inStock: Boolean(body.inStock),
        active: Boolean(body.active),
      })
    } else if (entity === 'option') {
      updateAtelierOption(
        String(body.stepKey),
        String(body.groupKey),
        String(body.id),
        {
          priceInr: Math.max(0, Math.round(Number(body.priceInr) || 0)),
          priceAed: Math.max(0, Math.round(Number(body.priceAed) || 0)),
          active: Boolean(body.active),
        }
      )
    } else if (entity === 'signatureLook') {
      toggleSignatureLook(String(body.slug), Boolean(body.active))
    } else {
      return NextResponse.json({ error: 'Unknown CMS entity.' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      garments: listAtelierGarments(true),
      fabrics: listAtelierFabrics(true),
      options: listAtelierOptions(true),
      signatureLooks: listSignatureLooks(true),
    })
  } catch {
    return NextResponse.json({ error: 'Unable to update CMS configuration.' }, { status: 500 })
  }
}
