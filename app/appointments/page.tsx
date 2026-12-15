import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { AppointmentForm } from '@/components/appointment-form'
import { BRAND } from '@/lib/brand-config'

export const metadata: Metadata = {
  title: 'Book a Private Appointment | Vanshika Babbar',
  description:
    'Some suits are better made around you. Not a walk-in store—once your booking is confirmed, our master tailors visit your residence, office, or hotel in Dubai or New Delhi.',
}

const CONSULTATION_STEPS = [
  {
    roman: 'I',
    title: 'Share Your Vision',
    copy: 'Select your city, preferred visit address, and tailoring focus—whether commissioning a signature suit, business wardrobe, or formal attire.',
  },
  {
    roman: 'II',
    title: 'Personal Consultation',
    copy: 'Once confirmed, our cloth specialist and cutter travel directly to your home, office, or hotel in Dubai or Delhi—or meet virtually—to align fabric and proportion.',
  },
  {
    roman: 'III',
    title: 'Your Bespoke Experience',
    copy: 'Crafted by Indian master tailors from heritage Italian cloths, we return to your door for trial fittings and final hand-finished delivery.',
  },
]

const SESSION_NOTES = [
  {
    title: 'We Travel to Your Door',
    detail: 'This is a private visiting atelier—not a walk-in store. No showroom travel required once confirmed.',
  },
  {
    title: 'Cloth Books Brought to You',
    detail: 'Inspect Italian worsteds, linens, silks, and evening barathea by hand in your own light and space.',
  },
  {
    title: 'Doorstep Fittings & Delivery',
    detail: 'Full 28-point measurement, basted trial fittings, and finished garment handover come directly to you.',
  },
]

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; product?: string; service?: string }>
}) {
  const sp = await searchParams
  const defaultLocation = sp.city === 'Delhi' ? 'Delhi' : 'Dubai'
  const defaultService = sp.service || 'Bespoke Suit'

  return (
    <>
      <SiteNav darkHero />
      <main className="min-h-screen bg-[#faf7f2] text-[#3d2419]">
        {/* Deep Chocolate Architectural Hero */}
        <section className="border-b border-[#c19a5b]/25 bg-[#1b0f0a] pb-14 pt-28 text-[#faf7f2] sm:pb-20 sm:pt-32 md:pb-24 md:pt-40">
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-6 md:px-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#d6b680] sm:tracking-[0.3em]">
                <span className="inline-block h-px w-8 bg-[#c19a5b]/70" />
                <span>Private Visiting Atelier · Dubai &amp; New Delhi</span>
              </div>

              <h1 className="mt-6 font-serif text-[clamp(2.25rem,5.2vw,4.6rem)] font-light leading-[1.05] text-[#faf7f2]">
                Some Suits Are Better{' '}
                <span className="block italic text-[#d6b680]">Made Around You.</span>
              </h1>

              <p className="mt-6 max-w-xl text-[15px] leading-[1.85] text-[#efe6da]/78">
                We do not operate a walk-in retail store. Once your appointment is confirmed,
                Vanshika Babbar&apos;s master tailors travel directly to your home, executive office,
                or hotel across Dubai and New Delhi to measure and craft your suit personally.
              </p>

              <dl className="mt-12 grid grid-cols-1 gap-6 border-t border-[#c19a5b]/20 pt-8 sm:grid-cols-3">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.24em] text-[#d6b680]">
                    Lineage
                  </dt>
                  <dd className="mt-1.5 font-serif text-xl font-light text-[#faf7f2]">
                    50+ Years of Craft
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.24em] text-[#d6b680]">
                    Measurement
                  </dt>
                  <dd className="mt-1.5 font-serif text-xl font-light text-[#faf7f2]">
                    28 Balance Points
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.24em] text-[#d6b680]">
                    Service Model
                  </dt>
                  <dd className="mt-1.5 font-serif text-xl font-light text-[#faf7f2]">
                    We Come to You
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-[#c19a5b]/30 bg-[#120a07] p-2.5">
                <div className="aspect-[4/5] overflow-hidden border border-[#c19a5b]/20">
                  <img
                    src="/images/mens-atelier.jpg"
                    alt="Vanshika Babbar bespoke master tailor measuring and crafting"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <p className="mt-3 text-right text-[10px] uppercase tracking-[0.24em] text-[#d6b680]/70">
                Vanshika Babbar Visiting Bespoke
              </p>
            </div>
          </div>
        </section>

        {/* Quiet Three-Movement Progression */}
        <section className="border-b border-[#dfd1c2] bg-[#f5efe6] py-14 md:py-16">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <div className="grid divide-y divide-[#d8c9b8] md:grid-cols-3 md:divide-x md:divide-y-0">
              {CONSULTATION_STEPS.map((step, idx) => (
                <div
                  key={step.roman}
                  className={`py-6 md:py-2 ${
                    idx === 0
                      ? 'md:pr-10'
                      : idx === 1
                      ? 'md:px-10'
                      : 'md:pl-10'
                  }`}
                >
                  <span className="font-serif text-2xl font-light italic text-[#a57c45]">
                    {step.roman}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-normal text-[#3d2419]">
                    {step.title}
                  </h2>
                  <p className="mt-2.5 text-[13.5px] leading-[1.8] text-[#5c4337]">
                    {step.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Main Private Dossier & Visiting Service Coverage */}
        <section className="bg-[#faf7f2] py-16 md:py-24">
          <div className="mx-auto grid max-w-[1440px] gap-14 px-6 lg:grid-cols-12 lg:px-12">
            {/* Left Service Regions & Visiting Notes */}
            <div className="space-y-10 lg:col-span-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#a57c45]">
                  Visiting Service Coverage
                </p>
                <h2 className="mt-2.5 font-serif text-3xl font-light text-[#3d2419]">
                  Not a Storefront. We Come to You.
                </h2>
                <p className="mt-3 text-[13.5px] leading-[1.8] text-[#5c4337]">
                  Rather than asking clients to visit a shop, our tailoring specialists bring complete
                  Italian fabric books and measurement tools directly to your preferred address
                  once your appointment is confirmed.
                </p>
              </div>

              <div className="divide-y divide-[#dfd1c2] border-y border-[#dfd1c2]">
                <div className="py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 gap-x-4">
                    <h3 className="font-serif text-2xl font-normal text-[#3d2419]">
                      Dubai Doorstep Tailoring
                    </h3>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#a57c45]">
                      {BRAND.locations.Dubai.label}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#5c4337]">
                    {BRAND.locations.Dubai.isPlaceholder
                      ? 'Residences, DIFC offices, and private hotel suites—our tailors visit you once confirmed.'
                      : BRAND.locations.Dubai.address}
                  </p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-[#85746a]">
                    Confirmed Home, Office &amp; Hotel Visits
                  </p>
                </div>

                <div className="py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 gap-x-4">
                    <h3 className="font-serif text-2xl font-normal text-[#3d2419]">
                      New Delhi Doorstep Tailoring
                    </h3>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#a57c45]">
                      {BRAND.locations.Delhi.label}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#5c4337]">
                    {BRAND.locations.Delhi.isPlaceholder
                      ? 'Private residences, executive offices, and estates across New Delhi—fitted by master tailors at your address.'
                      : BRAND.locations.Delhi.address}
                  </p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-[#85746a]">
                    Confirmed Home, Office &amp; Estate Visits
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#85746a]">
                  When We Visit You
                </p>
                <div className="space-y-4">
                  {SESSION_NOTES.map((item) => (
                    <div key={item.title} className="border-l border-[#c19a5b]/60 pl-4">
                      <h4 className="font-serif text-lg font-medium text-[#3d2419]">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#6d5447]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#dfd1c2] pt-6">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#85746a]">
                  Explore before our visit
                </p>
                <div className="mt-3 flex flex-wrap gap-6">
                  <Link
                    href="/collections"
                    className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#3d2419] underline decoration-[#c19a5b] underline-offset-4 transition-colors hover:text-[#a57c45]"
                  >
                    <span>Explore the Collection</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                  <Link
                    href="/design"
                    className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#3d2419] underline decoration-[#c19a5b] underline-offset-4 transition-colors hover:text-[#a57c45]"
                  >
                    <span>Design Your Suit</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Bespoke Visiting Reservation Dossier */}
            <div className="lg:col-span-7">
              <AppointmentForm
                mode="appointment"
                tone="dossier"
                defaultLocation={defaultLocation}
                defaultService={defaultService}
                productName={sp.product || null}
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
