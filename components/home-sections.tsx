'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import type { CatalogProduct } from '@/lib/catalog-seed'
import type { JournalArticle } from '@/lib/journal-data'
import { BRAND } from '@/lib/brand-config'
import { EditorialReveal } from './editorial-reveal'
import { AppointmentForm } from './appointment-form'
import { WhatsAppEnquiryButton } from './whatsapp-concierge'
import { BRAND_HOUSES, BrandHouseLogo } from './brand-house-logos'

export function HomeHero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-chocolate-deep text-ivory"
    >
      {/* Background Video / Editorial Poster */}
      <div className="absolute inset-0">
        <video
          src="/videos/hero-video.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/hd-4.jpg"
          className="h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep via-chocolate-deep/45 to-chocolate-deep/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-chocolate-deep/80 via-chocolate-deep/25 to-transparent" />
      </div>

      {/* Editorial Atelier Inset */}
      <div className="absolute right-10 top-28 z-20 hidden w-56 border border-gold/25 bg-chocolate/80 p-2 backdrop-blur-sm xl:block">
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src="/images/vb-signage.png"
            alt="Vanshika Babbar Bespoke Tailoring & Personal Styling House"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/75 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <span className="block text-[8px] uppercase tracking-luxe text-gold">
              Third Generation
            </span>
            <span className="mt-1 block font-serif text-sm text-ivory">
              Dubai &amp; Delhi Ateliers
            </span>
          </div>
        </div>
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-16 pt-36 sm:px-10 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-6 flex items-center gap-4 text-[10px] uppercase tracking-luxe text-gold">
            <span className="inline-block h-px w-10 bg-gold/60" />
            <span>50+ Years of Family Heritage · Dubai &amp; Delhi</span>
          </div>

          <h1 className="max-w-5xl font-serif text-[clamp(2.85rem,7.2vw,6.2rem)] font-light leading-[0.94] text-ivory">
            Bespoke Tailoring,{' '}
            <span className="block italic text-gold-light">
              Tailored Around Your Life.
            </span>
          </h1>

          <div className="mt-10 flex flex-col items-start justify-between gap-8 border-t border-ivory/15 pt-8 lg:flex-row lg:items-end">
            <p className="max-w-xl text-[15px] leading-[1.85] text-ivory/80">
              Established by Vanshika Babbar&apos;s great-grandfather over half a century ago.
              We unite fine Italian textiles with the artistry of Indian tailoring and quiet,
              personal wardrobe styling.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-3 border border-gold bg-gold px-7 py-4 text-[10px] uppercase tracking-luxe text-chocolate-deep transition-colors duration-300 hover:bg-ivory"
              >
                <span>Book Private Appointment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <WhatsAppEnquiryButton
                label="WhatsApp Concierge"
                variant="outline"
                className="border-ivory/35 text-ivory hover:border-gold hover:bg-chocolate/70 hover:text-ivory"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export function AtelierTableTeaserSection() {
  return (
    <section className="border-b border-gold/25 bg-chocolate-deep py-14 text-ivory">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 sm:px-10 lg:flex-row lg:items-center">
        <div className="flex items-start gap-5">
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
            className="mt-1 hidden h-11 w-11 shrink-0 items-center justify-center border border-gold/50 text-gold sm:flex"
          >
            ✦
          </motion.div>
          <div>
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Interactive Customisation · Custom Suits
            </span>
            <h2 className="mt-1.5 font-serif text-3xl font-light text-ivory sm:text-4xl">
              Design your bespoke suit at the cutting table.
            </h2>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ivory/75">
              Unroll Italian cloth bolts, select lapel architecture, lining, horn buttons,
              and hand-stitched monogramming with live INR &amp; AED estimates—then book a
              private Dubai or Delhi fitting.
            </p>
          </div>
        </div>

        <Link
          href="/design"
          className="inline-flex shrink-0 items-center gap-3 border border-gold bg-gold px-7 py-4 text-[10px] uppercase tracking-luxe text-chocolate-deep transition-colors hover:bg-ivory"
        >
          <span>Design Your Suit</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  )
}

export function PositioningSection() {
  return (
    <section className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <EditorialReveal className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              01 / Brand Positioning
            </span>
            <h2 className="mt-5 font-serif text-4xl font-light leading-[1.08] text-chocolate sm:text-5xl lg:text-[3.75rem]">
              Not merely a tailoring house—a private sartorial practice built around the
              way you live, travel, and lead.
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-[15px] leading-[1.85] text-taupe">
              From executive business wardrobes in Dubai to formal commissions in New Delhi,
              every garment begins with an unhurried dialogue on lifestyle, proportion, and
              personal presence.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-2 border-b border-chocolate/30 pb-1 text-[10px] uppercase tracking-luxe text-chocolate transition-colors hover:border-gold hover:text-gold"
            >
              Explore Our Services
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </EditorialReveal>
      </div>
    </section>
  )
}

export function LegacySection() {
  return (
    <section className="border-y border-chocolate/10 bg-beige/45 py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
          {/* Portrait & Editorial Frame */}
          <EditorialReveal className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <div className="aspect-[3/4] overflow-hidden border border-chocolate/10 bg-chocolate">
                  <img
                    src="/images/vanshika-portrait.jpg"
                    alt="Vanshika Babbar, continuing three generations of bespoke tailoring"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <p className="mt-3 text-[10px] uppercase tracking-luxe text-taupe">
                  Vanshika Babbar · Third-Generation Custodian
                </p>
              </div>
              <div className="flex flex-col justify-between gap-6 sm:col-span-5 sm:pt-12">
                <div className="aspect-[3/4] overflow-hidden border border-chocolate/10 bg-chocolate">
                  <img
                    src="/images/mens-atelier.jpg"
                    alt="Private men's bespoke tailoring salon"
                    className="h-full w-full object-cover"
                  />
                </div>
                <blockquote className="border-l-2 border-gold pl-4 font-serif text-xl italic leading-snug text-chocolate">
                  &ldquo;True heritage is never a museum piece—it is refined every day by
                  contemporary hands.&rdquo;
                </blockquote>
              </div>
            </div>
          </EditorialReveal>

          {/* Story Copy */}
          <EditorialReveal delay={0.1} className="lg:col-span-6 lg:pl-8">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              02 / Family Legacy · 50+ Years
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.08] text-chocolate sm:text-5xl">
              Founded by her great-grandfather. Reimagined for today.
            </h2>
            <p className="mt-7 text-[15px] leading-[1.9] text-taupe">
              More than fifty years ago, Vanshika&apos;s great-grandfather laid the
              foundations of a tailoring practice devoted to precision, quiet dignity, and
              individual care. Across generations, the family preserved the discipline of
              pattern-making and hand-finishing while building deep relationships with master
              tailors.
            </p>
            <p className="mt-5 text-[15px] leading-[1.9] text-taupe">
              Today, Vanshika carries that legacy forward with a contemporary perspective—pairing
              curated Italian fabrics with Indian craftsmanship and holistic personal styling
              for discerning clients in Dubai and Delhi.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-chocolate/15 pt-8">
              <div>
                <div className="font-serif text-3xl font-light text-chocolate sm:text-4xl">
                  50+
                </div>
                <div className="mt-1.5 text-[9px] uppercase tracking-luxe text-taupe">
                  Years of Legacy
                </div>
              </div>
              <div>
                <div className="font-serif text-3xl font-light text-chocolate sm:text-4xl">
                  3rd
                </div>
                <div className="mt-1.5 text-[9px] uppercase tracking-luxe text-taupe">
                  Generation House
                </div>
              </div>
              <div>
                <div className="font-serif text-3xl font-light text-chocolate sm:text-4xl">
                  2
                </div>
                <div className="mt-1.5 text-[9px] uppercase tracking-luxe text-taupe">
                  Cities · Dubai &amp; Delhi
                </div>
              </div>
            </div>

            <div className="mt-9">
              <Link
                href="/about"
                className="inline-flex items-center gap-3 border border-chocolate px-7 py-3.5 text-[10px] uppercase tracking-luxe text-chocolate transition-colors hover:bg-chocolate hover:text-ivory"
              >
                <span>Read the Heritage Story</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </div>
    </section>
  )
}

export function BespokeShowcaseSection() {
  const pillars = [
    {
      num: 'I',
      title: 'Individual Pattern Architecture',
      text: 'Every commission begins with an anatomical pattern drafted exclusively for your posture, shoulder slope, and natural movement.',
      img: '/images/craft-pattern.png',
    },
    {
      num: 'II',
      title: 'Bespoke Suits & Formalwear',
      text: 'From sharp boardroom tailoring to ceremonial eveningwear, constructed with hand-padded canvas and quiet interior balance.',
      img: '/images/hd-4.jpg',
    },
    {
      num: 'III',
      title: 'Private Fittings',
      text: 'Unrushed fittings in Dubai or Delhi ensure each lapel roll, sleeve pitch, and trouser drape settles effortlessly.',
      img: '/images/craft-fitting.png',
    },
  ]

  return (
    <section className="bg-chocolate py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <EditorialReveal className="flex flex-col justify-between gap-8 border-b border-ivory/15 pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              03 / Bespoke Tailoring
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-ivory sm:text-5xl">
              Architecture in cloth, cut one client at a time.
            </h2>
          </div>
          <Link
            href="/services#bespoke-suits"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-gold transition-colors hover:text-ivory"
          >
            <span>Explore Bespoke Suits</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </EditorialReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {pillars.map((item, idx) => (
            <EditorialReveal key={item.num} delay={idx * 0.08} className="group">
              <div className="aspect-[4/5] overflow-hidden border border-ivory/10 bg-chocolate-deep">
                <img
                  src={item.img}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="font-serif text-lg italic text-gold">{item.num}.</span>
                <h3 className="font-serif text-2xl font-light text-ivory">{item.title}</h3>
              </div>
              <p className="mt-3 text-[14px] leading-[1.8] text-ivory/70">{item.text}</p>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function StylingShowcaseSection() {
  const stylingServices = [
    {
      title: 'Personal Styling',
      detail:
        'Private image consultation aligned with your daily schedule, physique, and aesthetic sensibility.',
    },
    {
      title: 'Business Styling',
      detail:
        'Cohesive executive suiting and travel-ready tailoring engineered for leadership across Dubai and Delhi.',
    },
    {
      title: 'Formalwear Curation',
      detail:
        'Measured evening, ceremonial, and milestone attire designed for poise under every light.',
    },
    {
      title: 'Personalised Wardrobe Recommendations',
      detail:
        'Thoughtful seasonal edits—combining bespoke suits, separates, and proportions so every garment works together.',
    },
  ]

  return (
    <section className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-center">
          <EditorialReveal className="lg:col-span-5">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              04 / Personal &amp; Business Styling
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-chocolate sm:text-5xl">
              Designed around your calendar, not a seasonal rack.
            </h2>
            <p className="mt-6 text-[15px] leading-[1.85] text-taupe">
              We do not position our house as a suit factory. Vanshika advises each client
              personally—considering climate, boardroom culture, travel frequency, and formal
              invitations before recommending a single fabric or silhouette.
            </p>

            <div className="mt-10 divide-y divide-chocolate/12 border-y border-chocolate/12">
              {stylingServices.map((s) => (
                <div key={s.title} className="py-5">
                  <h3 className="font-serif text-2xl font-light text-chocolate">{s.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-[1.75] text-taupe">{s.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-9">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-3 border border-chocolate bg-chocolate px-7 py-4 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-chocolate-deep"
              >
                <span>Schedule a Styling Consultation</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.12} className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="aspect-[3/4] overflow-hidden border border-chocolate/10">
                <img
                  src="/images/hd-5.jpg"
                  alt="Business styling look — textured navy bespoke jacket"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] overflow-hidden border border-chocolate/10 sm:mt-14">
                <img
                  src="/images/hd-6.jpg"
                  alt="Tailored ivory pleated trousers — personal wardrobe styling"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </EditorialReveal>
        </div>
      </div>
    </section>
  )
}

export function CraftProvenanceSection() {
  return (
    <section className="bg-chocolate py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-center">
          <EditorialReveal className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-5">
              <div className="aspect-[4/5] overflow-hidden border border-ivory/10">
                <img
                  src="/images/process-fabric.png"
                  alt="Fine Italian fabric bolts selected for bespoke tailoring"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-10 aspect-[4/5] overflow-hidden border border-ivory/10">
                <img
                  src="/images/craft-handstitch.png"
                  alt="Indian master tailoring hand-stitching craftsmanship"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.1} className="lg:col-span-6 lg:pl-8">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              05 / Provenance &amp; Craft
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-ivory sm:text-5xl">
              Fine Italian mills. The quiet mastery of Indian tailoring.
            </h2>
            <p className="mt-7 text-[15px] leading-[1.9] text-ivory/75">
              Our cloths are sourced from distinguished Italian mills chosen for breathability,
              drape, and resilience—from crisp summer wools suited to Dubai to refined worsteds
              and evening silks for New Delhi.
            </p>
            <p className="mt-5 text-[15px] leading-[1.9] text-ivory/75">
              Each bolt is then shaped by master Indian tailors whose families have honed
              hand-canvas construction, pad-stitching, and invisible seam finishing over
              generations. It is the marriage of two textile traditions.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-ivory/15 pt-8 sm:grid-cols-2">
              <div>
                <h3 className="font-serif text-2xl font-light text-gold-light">
                  Italian Fabric Sourcing
                </h3>
                <p className="mt-2 text-[13px] leading-[1.75] text-ivory/65">
                  Selected for natural recovery, climate comfort, and luminous surface finish.
                </p>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-light text-gold-light">
                  Indian Hand-Craftsmanship
                </h3>
                <p className="mt-2 text-[13px] leading-[1.75] text-ivory/65">
                  Hand-cut patterns, pad-stitched lapels, and meticulous hand pressing.
                </p>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </div>
    </section>
  )
}

export function FeaturedCollectionsSection({
  products,
}: {
  products: CatalogProduct[]
}) {
  const featured = products.slice(0, 4)

  return (
    <section className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <EditorialReveal className="flex flex-col justify-between gap-6 border-b border-chocolate/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              06 / Featured Sample Catalogue
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-chocolate sm:text-5xl">
              Curated Signatures &amp; Sample Looks
            </h2>
            <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-taupe">
              Sample presentation placeholders below are shown for architectural review until
              final client product names, fabrics, and approved pricing are supplied.
            </p>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 border border-chocolate px-6 py-3 text-[10px] uppercase tracking-luxe text-chocolate transition-colors hover:bg-chocolate hover:text-ivory"
          >
            <span>View Full Sample Catalogue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </EditorialReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item, idx) => (
            <EditorialReveal
              key={item.slug}
              delay={idx * 0.06}
              className="flex flex-col justify-between border border-chocolate/12 bg-alabaster"
            >
              <div>
                <div className="relative aspect-[3/4] overflow-hidden bg-chocolate">
                  <img
                    src={item.imageUrl}
                    alt={`${item.name} — Vanshika Babbar sample look`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 border border-gold/40 bg-chocolate-deep/85 px-2.5 py-1 text-[8px] uppercase tracking-luxe text-gold-light">
                    Sample Placeholder
                  </span>
                </div>
                <div className="p-6">
                  <span className="text-[9px] uppercase tracking-luxe text-gold">
                    {item.category}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-light text-chocolate">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.7] text-taupe">
                    {item.subtitle}
                  </p>
                  <p className="mt-4 border-t border-chocolate/10 pt-3 text-[12px] font-medium text-chocolate">
                    {item.priceDisplay}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 px-6 pb-6">
                <Link
                  href={`/collections?product=${encodeURIComponent(item.slug)}`}
                  className="border border-chocolate bg-chocolate px-4 py-3 text-center text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:bg-gold hover:text-chocolate-deep"
                >
                  Enquire About Look
                </Link>
                <WhatsAppEnquiryButton
                  label="WhatsApp Enquiry"
                  productName={item.name}
                  productSlug={item.slug}
                  variant="outline"
                  className="w-full py-2.5"
                />
              </div>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AssociatedBrandsSection() {
  return (
    <section className="border-y border-chocolate/10 bg-beige/55 py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <EditorialReveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              07 / Associated Houses &amp; Mills
            </span>
            <h2 className="mt-3 font-serif text-3xl font-light text-chocolate sm:text-4xl">
              Brands &amp; Houses We Have Worked With
            </h2>
          </div>
          <Link
            href="/brands"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-chocolate transition-colors hover:text-gold"
          >
            <span>View Brands Page</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </EditorialReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_HOUSES.map((house) => (
            <div
              key={house.id}
              className="flex flex-col justify-between border border-chocolate/15 bg-alabaster p-7"
            >
              <div>
                <span className="text-[9px] uppercase tracking-luxe text-gold">
                  {house.type}
                </span>
                <div className="mt-4 flex min-h-[104px] items-center justify-center border border-chocolate/10 bg-ivory px-4 py-4">
                  <BrandHouseLogo id={house.id} />
                </div>
              </div>
              <p className="mt-5 border-t border-chocolate/10 pt-4 text-[12px] leading-relaxed text-taupe">
                {house.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function JournalPreviewSection({
  articles,
}: {
  articles: JournalArticle[]
}) {
  const preview = articles.slice(0, 3)

  return (
    <section className="bg-chocolate py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <EditorialReveal className="flex flex-col justify-between gap-6 border-b border-ivory/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              08 / Editorial &amp; Atelier Journal
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-ivory sm:text-5xl">
              Notes on Cloth, Proportion &amp; Dressing
            </h2>
          </div>
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-gold transition-colors hover:text-ivory"
          >
            <span>Explore All Articles &amp; Reels Guides</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </EditorialReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {preview.map((article, idx) => (
            <EditorialReveal key={article.slug} delay={idx * 0.08}>
              <Link href={`/journal/${article.slug}`} className="group block">
                <div className="aspect-[16/11] overflow-hidden border border-ivory/10 bg-chocolate-deep">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-5 flex items-center gap-3 text-[9px] uppercase tracking-luxe text-gold">
                  <span>{article.category}</span>
                  <span className="text-ivory/30">·</span>
                  <span className="text-ivory/60">{article.readingTime}</span>
                </div>
                <h3 className="mt-2 font-serif text-2xl font-light leading-snug text-ivory transition-colors group-hover:text-gold-light">
                  {article.title}
                </h3>
                <p className="mt-2.5 text-[13px] leading-[1.75] text-ivory/70">
                  {article.excerpt}
                </p>
              </Link>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function HomeAppointmentSection() {
  return (
    <section id="consultation" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          <EditorialReveal className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="text-[10px] uppercase tracking-luxe text-gold">
                09 / Private Appointment
              </span>
              <h2 className="mt-4 font-serif text-4xl font-light leading-[1.05] text-chocolate sm:text-5xl">
                Begin your private consultation in Dubai or Delhi.
              </h2>
              <p className="mt-6 text-[15px] leading-[1.85] text-taupe">
                Whether commissioning a bespoke business suit, planning formalwear, or
                restructuring an entire wardrobe through personal styling, every relationship
                begins with a private conversation.
              </p>

              <div className="mt-10 space-y-6 border-t border-chocolate/15 pt-8">
                <div>
                  <span className="text-[10px] uppercase tracking-luxe text-gold">
                    Dubai Atelier
                  </span>
                  <p className="mt-1.5 text-[14px] text-chocolate">
                    {BRAND.locations.Dubai.address}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-luxe text-gold">
                    Delhi Atelier
                  </span>
                  <p className="mt-1.5 text-[14px] text-chocolate">
                    {BRAND.locations.Delhi.address}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-luxe text-gold">
                    Direct Telephone
                  </span>
                  {BRAND.contactPhone ? (
                    <a
                      href={`tel:${BRAND.contactPhone.replace(/\s+/g, '')}`}
                      className="mt-1.5 block font-serif text-2xl text-chocolate hover:text-gold"
                    >
                      {BRAND.contactPhone}
                    </a>
                  ) : (
                    <p className="mt-1.5 text-[13px] text-taupe">
                      Official Telephone · Pending Client Confirmation
                    </p>
                  )}
                </div>
              </div>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.1} className="lg:col-span-7">
            <AppointmentForm mode="appointment" />
          </EditorialReveal>
        </div>
      </div>
    </section>
  )
}

export function WhatsAppBandSection() {
  return (
    <section className="border-t border-gold/20 bg-chocolate-deep py-16 text-ivory">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 sm:px-10 lg:flex-row lg:items-center">
        <div>
          <span className="text-[10px] uppercase tracking-luxe text-gold">
            10 / Direct Client Concierge
          </span>
          <h2 className="mt-2 font-serif text-3xl font-light text-ivory sm:text-4xl">
            Prefer an immediate conversation on WhatsApp?
          </h2>
          <p className="mt-2 max-w-xl text-[14px] text-ivory/70">
            Reach our Dubai or Delhi concierge directly for fabric enquiries, sample looks,
            or private fitting scheduling.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <WhatsAppEnquiryButton
            label="Start WhatsApp Enquiry"
            variant="light"
          />
          {BRAND.contactPhone ? (
            <a
              href={`tel:${BRAND.contactPhone.replace(/\s+/g, '')}`}
              className="border border-ivory/30 px-6 py-3.5 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              Call Atelier
            </a>
          ) : (
            <Link
              href="/contact"
              className="border border-ivory/30 px-6 py-3.5 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              Contact Details
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
