import { NextResponse } from 'next/server'
import { listProducts, updateProductPricing } from '@/lib/db'
import type { ProductAvailability } from '@/lib/catalog-seed'
import { getServerSession } from '@/lib/auth'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category') || undefined
  const products = listProducts(category)
  return NextResponse.json({ products })
}

export async function PATCH(request: Request) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Only House Leadership (Admin) may modify product pricing.' },
      { status: 403 }
    )
  }

  try {
    const body = (await request.json()) as Record<string, unknown>
    const slug = typeof body.slug === 'string' ? body.slug.trim() : ''
    const priceDisplay =
      typeof body.priceDisplay === 'string' ? body.priceDisplay.trim().slice(0, 100) : ''
    const currency =
      body.currency === 'INR' || body.currency === 'USD' ? body.currency : 'AED'
    const availability: ProductAvailability | undefined =
      body.availability === 'In Stock' ||
      body.availability === 'Made to Order' ||
      body.availability === 'Pending Client Confirmation'
        ? body.availability
        : undefined
    const priceAmount =
      body.priceAmount === null || body.priceAmount === '' || body.priceAmount === undefined
        ? null
        : Number(body.priceAmount)

    if (!slug || !priceDisplay) {
      return NextResponse.json(
        { error: 'Product slug and display price are required.' },
        { status: 400 }
      )
    }
    if (priceAmount !== null && (!Number.isFinite(priceAmount) || priceAmount < 0)) {
      return NextResponse.json({ error: 'Invalid numeric price amount.' }, { status: 400 })
    }

    const updated = updateProductPricing(slug, {
      priceDisplay,
      priceAmount: priceAmount !== null ? Math.round(priceAmount) : null,
      currency,
      availability,
    })

    if (!updated) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 })
    }

    return NextResponse.json({ product: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update pricing.' }, { status: 500 })
  }
}
