import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { ProductDetailClient } from '@/components/product-detail-client'
import { getProductBySlug, listProducts } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) {
    return {
      title: 'Suit Not Found | Vanshika Babbar',
    }
  }

  return {
    title: `${product.name} | Vanshika Babbar Collection`,
    description: product.description,
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  const relatedProducts = listProducts()
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3)

  return (
    <>
      <SiteNav />
      <main>
        <ProductDetailClient product={product} relatedProducts={relatedProducts} />
      </main>
      <SiteFooter />
    </>
  )
}
