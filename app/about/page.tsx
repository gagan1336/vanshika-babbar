import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { EditorialReveal } from '@/components/editorial-reveal'
import { WhatsAppBandSection } from '@/components/home-sections'

export const metadata: Metadata = {
  title: 'Heritage & Story — Over 50 Years of Bespoke Tailoring',
  description:
    'Founded by Vanshika Babbar’s great-grandfather over 50 years ago. Discover how Italian fabric sourcing and Indian tailoring craftsmanship meet contemporary luxury in Dubai and Delhi.',
  alternates: {
    canonical: '/about',
  },
}

export default function AboutPage() {
  return (
    <>
      <SiteNav />
      <main className="pt-18 sm:pt-24">
        {/* Editorial Header */}
        <section className="bg-chocolate py-14 text-ivory sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              The House · Over 50 Years of Legacy
            </span>
            <h1 className="mt-5 max-w-4xl font-serif text-4xl font-light leading-[1.02] text-ivory sm:text-6xl lg:text-7xl">
              A family legacy of over half a century,{' '}
              <span className="italic text-gold-light">carried into the contemporary world.</span>
            </h1>
            <p className="mt-8 max-w-2xl text-[15px] leading-[1.9] text-ivory/75">
              Vanshika Babbar represents the third generation of a tailoring lineage founded by
              her great-grandfather over fifty years ago—uniting Italian cloth provenance, Indian
              hand-tailoring mastery, and deeply personal wardrobe styling.
            </p>
          </div>
        </section>

        {/* Chapter I: Great-Grandfather & Founding */}
        <section className="bg-ivory py-24 sm:py-32">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
              <EditorialReveal className="lg:col-span-6">
                <div className="aspect-[4/5] overflow-hidden border border-chocolate/15">
                  <img
                    src="/images/vanshika-portrait.jpg"
                    alt="Vanshika Babbar — Founder & Creative Director"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="lg:col-span-6 lg:pl-8">
                <span className="text-[10px] uppercase tracking-luxe text-gold">
                  Chapter I · The Founding &amp; Continuation
                </span>
                <h2 className="mt-4 font-serif text-4xl font-light leading-[1.08] text-chocolate sm:text-5xl">
                  From her great-grandfather&apos;s cutting table to Dubai and New Delhi.
                </h2>
                <p className="mt-7 text-[15px] leading-[1.9] text-taupe">
                  More than five decades ago, Vanshika&apos;s great-grandfather established a
                  tailoring house rooted in one principle: every garment must honour the posture,
                  character, and daily life of the person wearing it. Nothing was rushed; every
                  seam was accountable to the family name.
                </p>
                <p className="mt-5 text-[15px] leading-[1.9] text-taupe">
                  Growing up surrounded by bolts of wool, chalked patterns, and quiet fittings,
                  Vanshika inherited not merely a craft, but an instinct for proportion. Her vision
                  is to bring a refined contemporary touch to that heritage—preserving its integrity
                  while expanding into executive personal styling and bespoke wardrobes for clients
                  across Dubai and Delhi.
                </p>
              </EditorialReveal>
            </div>
          </div>
        </section>

        {/* Chapter II: Italian Fabrics + Indian Craftsmanship */}
        <section className="border-y border-chocolate/10 bg-beige/50 py-24 sm:py-32">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
              <EditorialReveal className="border border-chocolate/12 bg-alabaster p-5 sm:p-10 md:p-12">
                <span className="text-[10px] uppercase tracking-luxe text-gold">
                  01 · Textile Provenance
                </span>
                <h3 className="mt-3 font-serif text-3xl font-light text-chocolate sm:text-4xl">
                  Italian Fabric Sourcing
                </h3>
                <p className="mt-5 text-[15px] leading-[1.85] text-taupe">
                  We source cloths from some of Italy&apos;s finest weaving mills—selected for
                  natural breathability, disciplined drape, and resilience across climates. Each
                  selection is evaluated in person for how it moves, recovers from travel, and
                  catches light.
                </p>
                <div className="mt-8 aspect-[16/10] overflow-hidden border border-chocolate/10">
                  <img
                    src="/images/process-fabric.png"
                    alt="Fine Italian suiting fabrics curated by Vanshika Babbar"
                    className="h-full w-full object-cover"
                  />
                </div>
              </EditorialReveal>

              <EditorialReveal
                delay={0.1}
                className="border border-chocolate/12 bg-alabaster p-5 sm:p-10 md:p-12"
              >
                <span className="text-[10px] uppercase tracking-luxe text-gold">
                  02 · Sartorial Execution
                </span>
                <h3 className="mt-3 font-serif text-3xl font-light text-chocolate sm:text-4xl">
                  Indian Tailoring Craftsmanship
                </h3>
                <p className="mt-5 text-[15px] leading-[1.85] text-taupe">
                  Italian cloth comes to life through the patience and mastery of Indian
                  tailors—artisans steeped in hand-basted canvas, pad-stitched lapels, and quiet
                  interior finishing. Every garment is shaped millimetre by millimetre across
                  private fittings.
                </p>
                <div className="mt-8 aspect-[16/10] overflow-hidden border border-chocolate/10">
                  <img
                    src="/images/craft-handstitch.png"
                    alt="Indian master tailoring hand-stitching detail"
                    className="h-full w-full object-cover"
                  />
                </div>
              </EditorialReveal>
            </div>
          </div>
        </section>

        {/* Chapter III: Contemporary Vision CTA */}
        <section className="bg-ivory py-24">
          <div className="mx-auto max-w-4xl px-6 text-center sm:px-10">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Contemporary Luxury · Individual Attention
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-tight text-chocolate sm:text-5xl">
              Experience a private consultation in Dubai or New Delhi.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-[1.85] text-taupe">
              Every commission is guided personally—combining our heritage tailoring standards
              with modern lifestyle styling.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-3 border border-chocolate bg-chocolate px-8 py-4 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-chocolate-deep"
              >
                <span>Request Appointment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/services"
                className="border border-chocolate/25 px-8 py-4 text-[10px] uppercase tracking-luxe text-chocolate transition-colors hover:border-gold"
              >
                Explore Services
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
