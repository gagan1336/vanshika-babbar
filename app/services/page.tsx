import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { EditorialReveal } from '@/components/editorial-reveal'
import { WhatsAppEnquiryButton } from '@/components/whatsapp-concierge'

export const metadata: Metadata = {
  title: 'Services — Bespoke Suits, Personal & Business Styling | Dubai & New Delhi',
  description:
    'Private visiting tailoring and personal styling across Dubai and New Delhi. Once your appointment is confirmed, we come to your residence, office, or hotel to measure, fit, and craft bespoke suits.',
  alternates: {
    canonical: '/services',
  },
}

const VISITING_PILLARS = [
  {
    roman: 'I',
    title: 'We Come to Your Door',
    copy: 'No walk-in stores or showroom visits. Confirm your date and our specialists bring Italian cloth books directly to your residence, office, or hotel.',
  },
  {
    roman: 'II',
    title: 'Measured in Complete Privacy',
    copy: 'A forty-minute unhurried sitting captures 28 anatomical balance points, stance pitch, and lifestyle proportion tailored exclusively to you.',
  },
  {
    roman: 'III',
    title: 'Basted Trials & Handover',
    copy: 'Shaped by Indian master tailors across canvas and lapel, each suit returns to your door for trial adjustments and final hand-finished delivery.',
  },
]

const SERVICES = [
  {
    id: 'bespoke-suits',
    num: '01',
    shortLabel: 'Bespoke Suits',
    title: 'Bespoke Suits',
    focusParam: 'Bespoke Suit',
    subtitle: 'Individual Pattern · Heritage Italian Cloth · Indian Hand-Craftsmanship',
    description:
      'Every bespoke commission begins with an original paper pattern drafted solely around your shoulder slope, stride, and rib structure. Constructed with floating natural horsehair canvas and padded collars stitched by hand, the suit settles silently without stiffness.',
    highlights: [
      'Private doorstep measurement across 28 posture balance points',
      'Curated superfine wool, silk, linen, and flannel books brought to you',
      'Dedicated basted trial fittings and final delivery at your location',
    ],
    image: '/images/hd-3.jpg',
    caption: 'Floating full-canvas basted trial fitting',
  },
  {
    id: 'personal-styling',
    num: '02',
    shortLabel: 'Personal Styling',
    title: 'Personal Styling',
    focusParam: 'Personal Wardrobe Styling',
    subtitle: 'Quiet Signature · Built Around Your Private Rhythm',
    description:
      'True style has little to do with trends. Personal styling starts by studying how you actually live—your climates, social circle, preferred ease, and proportions—to shape an understated signature look across formal and relaxed dressing.',
    highlights: [
      'One-on-one lifestyle consultation at home, office, or virtually',
      'Calibrated lapel geometry, drape, and tonal colour direction',
      'Seamless pairing of new jackets and trousers with pieces you own',
    ],
    image: '/images/hd-1.jpg',
    caption: 'Breathable linen peak-lapel styling with extended-tab trousers',
  },
  {
    id: 'business-styling',
    num: '03',
    shortLabel: 'Business Styling',
    title: 'Business Styling',
    focusParam: 'Business Styling',
    subtitle: 'Boardroom Authority · Engineered for Travel Across Capitals',
    description:
      'Conceived for founders, principals, and international executives navigating back-to-back flights between Dubai, New Delhi, and global capitals. High-twist Italian worsteds shrug off creases while retaining sharp shoulder composure from morning briefings to late dinners.',
    highlights: [
      'Crease-recovery, high-twist business suitings for warm & cabin climates',
      'Multi-day travel wardrobe matrices from core navy and charcoal staples',
      'Flexible office or residence fittings scheduled around executive travel',
    ],
    image: '/images/hd-2.jpg',
    caption: 'VB charcoal chalk-stripe executive suit composition',
  },
  {
    id: 'formalwear',
    num: '04',
    shortLabel: 'Formalwear',
    title: 'Formalwear',
    focusParam: 'Formalwear',
    subtitle: 'Black Tie · Milestone Celebrations · Evening Distinction',
    description:
      'For formal dinners, weddings, and private hosting where evening light demands exacting restraint. From crisp ivory three-piece silhouettes to silk-faced peak and shawl dinner jackets, every detail—from waist line to cuff reveal—is balanced on your frame.',
    highlights: [
      'Midnight barathea, silk-linen ceremonial three-pieces & dinner jackets',
      'Hand-rolled satin or grosgrain facings crafted to personal lapel width',
      'Coordinated evening shirting, trousers, and silk accessories curated together',
    ],
    image: '/images/hd-7.jpg',
    caption: 'Private ivory ceremonial three-piece formal commission',
  },
  {
    id: 'wardrobe-recommendations',
    num: '05',
    shortLabel: 'Wardrobe Curation',
    title: 'Personalised Wardrobe Recommendations',
    focusParam: 'Custom Design',
    subtitle: 'Long-Term Architecture · Seasonal Continuity',
    description:
      'Rather than isolated one-off garments, Vanshika maintains a living record of your proportions and seasonal cloth choices—allowing your tailoring library to expand effortlessly year after year with jackets, odd trousers, and separates that work interchangeably.',
    highlights: [
      'Audit of existing suiting with purposeful seasonal gap planning',
      'Modular capsules spanning separates, knit polos, shirts, and outerwear',
      'Archived house pattern retained discreetly for future effortless commissions',
    ],
    image: '/images/hd-10.jpg',
    caption: 'Seasonal odd-jacket pairing curated across complimentary weaves',
  },
]

export default function ServicesPage() {
  return (
    <>
      <SiteNav darkHero />
      <main className="min-h-screen bg-[#faf7f2] text-[#3d2419]">
        {/* Deep Chocolate Visiting Atelier Hero */}
        <section className="border-b border-[#c19a5b]/25 bg-[#1b0f0a] pb-14 pt-28 text-[#faf7f2] sm:pb-20 sm:pt-32 md:pb-24 md:pt-40">
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-6 md:px-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#d6b680] sm:tracking-[0.3em]">
                <span className="inline-block h-px w-8 bg-[#c19a5b]/70" />
                <span>Private Visiting Services · Dubai &amp; New Delhi</span>
              </div>

              <h1 className="mt-6 font-serif text-[clamp(2.25rem,5.2vw,4.7rem)] font-light leading-[1.05] text-[#faf7f2]">
                Tailored Around Your Life,{' '}
                <span className="block italic text-[#d6b680]">Crafted at Your Door.</span>
              </h1>

              <p className="mt-6 max-w-xl text-[15px] leading-[1.88] text-[#efe6da]/78">
                Vanshika Babbar operates strictly by private visiting appointment—never a walk-in
                showroom. Once confirmed, our cloth specialists and master cutters travel directly to
                your residence, office, or hotel to shape every garment around your cadence.
              </p>

              {/* Discreet Anchored Discipline Index */}
              <div className="mt-10 border-t border-[#c19a5b]/20 pt-7">
                <p className="text-[9.5px] uppercase tracking-[0.26em] text-[#d6b680]/80">
                  Five Disciplines
                </p>
                <nav
                  aria-label="Service Disciplines"
                  className="mt-3.5 flex flex-wrap gap-x-6 gap-y-2.5"
                >
                  {SERVICES.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="inline-flex items-baseline gap-2 border-b border-transparent pb-0.5 text-[12px] text-[#efe6da]/85 transition-colors hover:border-[#d6b680] hover:text-[#d6b680]"
                    >
                      <span className="font-serif italic text-[#d6b680]">{s.num}</span>
                      <span>{s.shortLabel}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-[#c19a5b]/30 bg-[#120a07] p-2.5">
                <div className="aspect-[4/5] overflow-hidden border border-[#c19a5b]/20">
                  <img
                    src="/images/craft-handstitch.png"
                    alt="Master hand-pad stitching collar and lapel canvas at Vanshika Babbar"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <p className="mt-3 text-right text-[10px] uppercase tracking-[0.24em] text-[#d6b680]/70">
                Hand-Basted Collar &amp; Canvas Construction
              </p>
            </div>
          </div>
        </section>

        {/* Quiet Visiting Standard Band */}
        <section className="border-b border-[#dfd1c2] bg-[#f5efe6] py-14 md:py-16">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <div className="grid divide-y divide-[#d8c9b8] md:grid-cols-3 md:divide-x md:divide-y-0">
              {VISITING_PILLARS.map((item, idx) => (
                <div
                  key={item.roman}
                  className={`py-6 md:py-2 ${
                    idx === 0 ? 'md:pr-10' : idx === 1 ? 'md:px-10' : 'md:pl-10'
                  }`}
                >
                  <span className="font-serif text-2xl font-light italic text-[#a57c45]">
                    {item.roman}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-normal text-[#3d2419]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-[13.5px] leading-[1.8] text-[#5c4337]">
                    {item.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editorial Five-Service Folio */}
        <section className="bg-[#faf7f2] py-20 md:py-28">
          <div className="mx-auto max-w-[1440px] space-y-24 px-6 md:px-12 lg:space-y-32">
            {SERVICES.map((service, idx) => {
              const reversed = idx % 2 === 1
              return (
                <EditorialReveal
                  key={service.id}
                  className="scroll-mt-28 border-b border-[#dfd1c2] pb-20 last:border-b-0 last:pb-0 lg:pb-24"
                >
                  <div
                    id={service.id}
                    className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
                  >
                    <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                      <div className="border border-[#dfd1c2] bg-[#fdfbf8] p-2.5 shadow-[0_24px_60px_-36px_rgba(42,24,16,0.22)]">
                        <div className="aspect-[4/5] overflow-hidden bg-[#efe6da]">
                          <img
                            src={service.image}
                            alt={`${service.title} — Vanshika Babbar`}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                          />
                        </div>
                      </div>
                      <p className="mt-3 text-[10.5px] uppercase tracking-[0.2em] text-[#85746a]">
                        {service.num} — {service.caption}
                      </p>
                    </div>

                    <div
                      className={`lg:col-span-6 ${
                        reversed ? 'lg:order-1 lg:pr-6' : 'lg:pl-6'
                      }`}
                    >
                      <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#a57c45]">
                        {service.num} · {service.subtitle}
                      </span>

                      <h2 className="mt-3.5 font-serif text-3xl font-light leading-[1.08] text-[#3d2419] sm:text-4xl md:text-5xl">
                        {service.title}
                      </h2>

                      <p className="mt-6 text-[15px] leading-[1.9] text-[#5c4337]">
                        {service.description}
                      </p>

                      <dl className="mt-9 divide-y divide-[#dfd1c2] border-y border-[#dfd1c2]">
                        {service.highlights.map((h, hi) => (
                          <div key={h} className="flex items-baseline gap-4 py-3.5 text-[13.5px]">
                            <dt className="font-serif italic text-[#a57c45]">
                              {hi === 0 ? 'I' : hi === 1 ? 'II' : 'III'}
                            </dt>
                            <dd className="text-[#3d2419]">{h}</dd>
                          </div>
                        ))}
                      </dl>

                      <div className="mt-9 flex flex-wrap items-center gap-3.5">
                        <Link
                          href={`/appointments?service=${encodeURIComponent(service.focusParam)}`}
                          className="inline-flex items-center gap-3 border border-[#3d2419] bg-[#3d2419] px-7 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#faf7f2] transition-colors duration-300 hover:border-[#24140d] hover:bg-[#24140d]"
                        >
                          <span>Request Visiting Appointment</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </Link>
                        <WhatsAppEnquiryButton
                          label="WhatsApp Concierge"
                          service={service.title}
                          variant="outline"
                          className="border-[#dfd1c2] bg-white text-[#3d2419] hover:border-[#3d2419]"
                        />
                      </div>
                    </div>
                  </div>
                </EditorialReveal>
              )
            })}
          </div>
        </section>

        {/* Closing Visiting Invitation Band */}
        <section className="border-t border-[#c19a5b]/25 bg-[#24140d] py-16 text-[#faf7f2] md:py-20">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 md:px-12 lg:flex-row lg:items-center">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#d6b680]">
                We Come to You · Dubai &amp; New Delhi
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-light text-[#faf7f2] sm:text-4xl">
                Begin With One Confirmed Visit.
              </h2>
              <p className="mt-2.5 max-w-xl text-[14px] leading-relaxed text-[#efe6da]/75">
                Reserve a private home, office, or hotel fitting and handle Italian suiting books
                in complete discretion before commissioning a single cut.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-3 border border-[#d6b680] bg-[#d6b680] px-7 py-4 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#24140d] transition-colors hover:border-[#faf7f2] hover:bg-[#faf7f2]"
              >
                <span>Arrange Visiting Appointment</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
              <WhatsAppEnquiryButton
                label="Message via WhatsApp"
                variant="light"
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
