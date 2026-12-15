import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Check, Sparkles } from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { CollectionsClient } from '@/components/collections-client'
import { listProducts } from '@/lib/db'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Shop the Collection | Vanshika Babbar',
  description:
    'Commission tailored double-breasted suits, executive silhouettes, summer linens, and evening formalwear cut around your exact measurements across Dubai and New Delhi.',
}

const COMPACT_ASSURANCES = [
  'Cut to Your Exact Measurements',
  'Full-Canvas Hand Construction',
  '2 Private Fittings Guaranteed',
] as const

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; selected?: string }>
}) {
  const sp = await searchParams
  const products = listProducts()

  if (sp.selected) {
    const matched = products.find((p) => p.slug === sp.selected)
    if (matched) {
      redirect(`/collections/${matched.slug}`)
    }
  }

  return (
    <>
      <SiteNav />
      <main className="min-h-screen bg-[#faf7f2] pt-16 text-[#3d2419] sm:pt-20">
        {/* Compact Scannable Store Header — Gets Products Immediately Above the Fold */}
        <section className="border-b border-[#dfd1c2] bg-[#fdfbf8] py-6 sm:py-8">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-8">
              <div className="max-w-2xl">
                <p className="text-[9.5px] font-medium uppercase tracking-[0.28em] text-[#a57c45]">
                  The House Store · Ready &amp; Made-to-Order
                </p>
                <h1 className="mt-1.5 font-serif text-2xl font-light leading-[1.1] text-[#3d2419] sm:text-3xl md:text-[38px]">
                  Tailored Silhouettes.{' '}
                  <span className="italic text-[#8a6534]">Cut Around You.</span>
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-[#5c4337] sm:text-sm">
                  Compare signature house cuts in one view. Select any piece to switch angles, enter exact coat &amp; trouser measurements, or reserve with zero online risk.
                </p>
              </div>

              <div className="flex flex-col items-start gap-2.5 lg:items-end">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] uppercase tracking-[0.16em] text-[#5c4337]">
                  {COMPACT_ASSURANCES.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-[#a57c45]" strokeWidth={2} />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
                <Link
                  href="/design"
                  className="inline-flex items-center gap-1.5 border-b border-[#c19a5b] pb-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#3d2419] transition-colors hover:text-[#a57c45]"
                >
                  <Sparkles className="h-3 w-3 text-[#a57c45]" strokeWidth={1.6} />
                  <span>Prefer choosing fabric &amp; lapel live? Open Custom Studio →</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <CollectionsClient products={products} initialCategory={sp.category || 'All'} />

        {/* Discreet Path B Invitation Below Store Grid */}
        <section className="border-t-2 border-[#c19a5b]/40 bg-[#331e15] py-16 text-[#faf7f2] sm:py-20">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center md:px-10">
            <div className="max-w-xl">
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#d6b680]">
                Bespoke &amp; Personal Styling · Dubai &amp; Delhi
              </p>
              <h2 className="mt-3 font-serif text-3xl font-light text-[#faf7f2] md:text-4xl">
                Want a Suit Built From Scratch Around Your Wardrobe?
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-[#efe6da]/80">
                Design custom cloths, lapels, and sleeve cuffs in our live 3D studio—or invite our tailors privately to your residence, office, or hotel.
              </p>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                href="/design"
                className="inline-flex items-center justify-center border border-[#d6b680]/60 px-6 py-4 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#faf7f2] transition-colors hover:border-[#d6b680] hover:bg-[#d6b680] hover:text-[#2a1810]"
              >
                Open Custom Suits Studio
              </Link>
              <Link
                href="/appointments"
                className="inline-flex items-center justify-center border border-[#d6b680] bg-[#d6b680] px-7 py-4 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#2a1810] transition-colors hover:border-[#faf7f2] hover:bg-[#faf7f2]"
              >
                Book Private Appointment
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
