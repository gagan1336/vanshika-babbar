import type { Metadata } from 'next'
import { listProducts } from '@/lib/db'
import { listRackLooks } from '@/lib/rack-db'
import { SiteFooter } from '@/components/site-footer'
import { TheRack } from '@/components/rack/the-rack'
import { HomeDualPathwaySections } from '@/components/home-runway-sections'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'The Tailored Edit — Vanshika Babbar',
  description:
    'Browse bespoke looks curated by Vanshika Babbar. Discover a 50-year family tailoring heritage pairing Italian cloths with Indian hand-craftsmanship and personal styling in Dubai and Delhi.',
  alternates: {
    canonical: '/',
  },
}

export default function HomePage() {
  const products = listProducts()
  const featured = products.filter((p) => p.isFeatured)
  const rackLooks = listRackLooks(false)

  return (
    <>
      <main>
        {/* SECTION 1 — HERO (Completely Untouched) */}
        <TheRack looks={rackLooks} />

        {/* SECTIONS 2–9 — Dual-Pathway Revenue Experience & Editorial Heritage */}
        <HomeDualPathwaySections
          products={featured.length > 0 ? featured : products}
        />
      </main>

      {/* SECTION 10 — FOOTER */}
      <SiteFooter />
    </>
  )
}
