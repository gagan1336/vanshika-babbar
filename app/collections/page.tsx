import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Award, CheckCircle2, Ruler, Scissors, Sparkles } from 'lucide-react'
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

const HOUSE_PILLARS = [
  {
    icon: Ruler,
    title: 'Cut to Your Exact Measurements',
    detail: 'Individual coat and trouser patterns drafted around your posture — never pulled off a generic rack.',
  },
  {
    icon: Scissors,
    title: 'Hand-Padded Canvas Structure',
    detail: 'Architectural chest roll and clean shoulder balance sculpted to command every room you enter.',
  },
  {
    icon: Sparkles,
    title: 'Storied European Mills',
    detail: 'Woven by Zegna, Loro Piana, Dormeuil, and Holland & Sherry for crease-resilient warmth and breathability.',
  },
  {
    icon: CheckCircle2,
    title: 'Complimentary Fit Guarantee',
    detail: 'Two private fittings or insured alterations covered until your silhouette drapes weightlessly.',
  },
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
      <main className="min-h-screen bg-[#faf7f2] pt-18 text-[#3d2419] sm:pt-20">
        {/* Editorial Authority Hero */}
        <section className="border-b border-[#dfd1c2] bg-[#fdfbf8] py-10 sm:py-14 md:py-20">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 bg-[#3d2419] px-3 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#d6b680] sm:px-3.5 sm:text-[10px] sm:tracking-[0.28em]">
                  <Award className="h-3 w-3 shrink-0" strokeWidth={1.6} />
                  <span>The House Collection · Ready &amp; Made-to-Order Commissions</span>
                </span>
                <h1 className="mt-5 font-serif text-3xl font-light leading-[1.06] text-[#3d2419] sm:text-4xl md:text-6xl">
                  Tailored to Command Every Room{' '}
                  <span className="italic text-[#a57c45]">You Walk Into.</span>
                </h1>
                <p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#5c4337]">
                  Fifty years of family pattern-making heritage distilled into silhouettes you can commission directly online. Select a house cut below to inspect every tailoring angle, enter your exact coat and trouser measurements, and reserve with complimentary fit assurance.
                </p>
              </div>

              <div className="shrink-0 border border-[#3d2419]/20 bg-[#f3eae0] px-6 py-5 lg:max-w-xs">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a6534]">
                  Dubai &amp; New Delhi Concierge
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5c4337]">
                  Prefer private swatches in person or a full wardrobe plan? Meet our cutters at your office, residence, or salon.
                </p>
                <Link
                  href="/appointments"
                  className="mt-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#3d2419] underline decoration-[#c19a5b] underline-offset-4 transition-colors hover:text-[#2a1810]"
                >
                  Book a Private Appointment →
                </Link>
              </div>
            </div>

            {/* 4-Pillar Trust & Risk-Reversal Strip */}
            <div className="mt-12 grid gap-4 border-t border-[#dfd1c2] pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {HOUSE_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <div
                    key={pillar.title}
                    className="flex items-start gap-3.5 border border-[#dfd1c2]/80 bg-[#faf7f2] p-4"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-[#c19a5b]/50 bg-[#3d2419] text-[#d6b680]">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#3d2419]">
                        {pillar.title}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#6d5447]">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <CollectionsClient products={products} initialCategory={sp.category || 'All'} />

        {/* Discreet Path B Invitation Below Grid */}
        <section className="border-t-2 border-[#c19a5b]/40 bg-[#331e15] py-20 text-[#faf7f2]">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 md:flex-row md:items-center md:px-12">
            <div className="max-w-xl">
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#d6b680]">
                Bespoke &amp; Personal Styling · Dubai &amp; Delhi
              </p>
              <h2 className="mt-3 font-serif text-3xl font-light text-[#faf7f2] md:text-4xl">
                Some Moments Call for a Suit Built Solely Around You.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#efe6da]/80">
                From multi-day wedding capsules to boardroom travel wardrobes in Zegna, Loro Piana, Dormeuil, or Holland &amp; Sherry — design yours interactively online or sit privately with Vanshika&apos;s team.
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
