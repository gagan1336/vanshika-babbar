import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppBandSection } from '@/components/home-sections'
import { BRAND_HOUSES, BrandHouseLogo } from '@/components/brand-house-logos'

export const metadata: Metadata = {
  title: 'Associated Brands & Fabric Mills',
  description:
    'Discover the storied European fabric houses — Zegna, Loro Piana, Dormeuil, and Holland & Sherry — woven into Vanshika Babbar bespoke tailoring.',
  alternates: {
    canonical: '/brands',
  },
}

export default function BrandsPage() {
  return (
    <>
      <SiteNav />
      <main className="pt-18 sm:pt-24">
        <section className="bg-chocolate py-14 text-ivory sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Provenance &amp; Partnerships
            </span>
            <h1 className="mt-5 max-w-4xl font-serif text-4xl font-light leading-[1.02] text-ivory sm:text-6xl lg:text-7xl">
              Brands &amp; Houses{' '}
              <span className="italic text-gold-light">We Have Worked With</span>
            </h1>
            <p className="mt-7 max-w-2xl text-[15px] leading-[1.9] text-ivory/75">
              Vanshika Babbar sources superfine wools, silk-linen blends, and evening cloths from Europe&apos;s most distinguished tailoring houses across Biella, Paris, and Savile Row.
            </p>
          </div>
        </section>

        <section className="bg-ivory py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
            <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
              {BRAND_HOUSES.map((house) => (
                <article
                  key={house.id}
                  className="flex flex-col justify-between border border-chocolate/15 bg-alabaster p-5 sm:p-10"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-chocolate/10 pb-4">
                      <span className="text-[10px] uppercase tracking-luxe text-gold">
                        {house.type}
                      </span>
                      <span className="text-[9px] uppercase tracking-luxe text-taupe">
                        {house.founded}
                      </span>
                    </div>

                    <div className="mt-6 flex min-h-[124px] items-center justify-center border border-chocolate/12 bg-ivory px-6 py-6">
                      <BrandHouseLogo id={house.id} />
                    </div>

                    <p className="mt-6 text-[14px] leading-[1.85] text-taupe">{house.detail}</p>
                  </div>

                  <div className="mt-6 border-t border-chocolate/10 pt-4 text-[10px] uppercase tracking-luxe text-gold">
                    {house.signatureCloths}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 flex flex-col justify-between gap-4 border border-chocolate/15 bg-alabaster p-8 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-gold/60 bg-chocolate font-serif text-base tracking-wider text-gold-light">
                  VB
                </span>
                <div>
                  <span className="text-[10px] uppercase tracking-luxe text-gold">
                    House Collaborations · Global
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-light text-chocolate">
                    Executive, Club &amp; Salon Partners
                  </h2>
                </div>
              </div>
              <p className="max-w-xl text-[13px] leading-relaxed text-taupe">
                Private wardrobe capsules, visiting club residencies, and bespoke commissions curated with leading hospitality &amp; advisory houses.
              </p>
            </div>

            <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-chocolate/15 pt-10">
              <p className="max-w-xl text-[14px] leading-relaxed text-taupe">
                Interested in experiencing fabric swatches in person? Book a private viewing
                in Dubai or New Delhi.
              </p>
              <Link
                href="/appointments"
                className="inline-flex items-center gap-3 border border-chocolate bg-chocolate px-7 py-4 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-chocolate-deep"
              >
                <span>Arrange Fabric Viewing</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        <WhatsAppBandSection />
      </main>
      <SiteFooter />
    </>
  )
}
