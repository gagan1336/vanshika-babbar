'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { CatalogProduct } from '@/lib/catalog-seed'
import { BRAND_HOUSES, BrandHouseLogo } from '@/components/brand-house-logos'

gsap.registerPlugin(ScrollTrigger)

interface HomeDualPathwaySectionsProps {
  products: CatalogProduct[]
}

export function HomeDualPathwaySections({ products }: HomeDualPathwaySectionsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const featured = products.slice(0, 3)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 18,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            once: true,
          },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-hairline]').forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.05,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: line,
            start: 'top 90%',
            once: true,
          },
        })
      })

      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-parallax-frame]').forEach((frame) => {
          const img = frame.querySelector('img')
          if (!img) return
          gsap.fromTo(
            img,
            { yPercent: -4, scale: 1.04 },
            {
              yPercent: 4,
              scale: 1.04,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7,
              },
            }
          )
        })
      })
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }, root)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <div ref={rootRef} className="bg-[#faf7f2] text-[#3d2419]">
      {/* Signature Chocolate Brown House Ribbon Below Hero */}
      <div className="border-y border-[#c19a5b]/45 bg-[#3d2419] px-6 py-4 text-[#faf7f2]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-7 w-7 items-center justify-center border border-[#c19a5b]/70 bg-[#2a1810] font-serif text-xs tracking-wider text-[#d6b680]">
              VB
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#f3eae0]">
              Vanshika Babbar · Bespoke Tailoring &amp; Curated Menswear
            </span>
          </div>
          <span className="text-[10px] uppercase tracking-[0.26em] text-[#d6b680]">
            Nearly Five Decades of Legacy · Dubai &amp; New Delhi
          </span>
        </div>
      </div>

      {/* 1. HERITAGE & VANSHIKA'S STORY (SECOND SECTION RIGHT AFTER HERO) */}
      <section
        id="heritage"
        className="border-b border-[#dfd1c2] bg-[#faf7f2] py-14 sm:py-20 md:py-28"
      >
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-6 md:px-12 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="grid grid-cols-12 gap-3 sm:gap-4 lg:col-span-6">
            <div
              data-parallax-frame
              className="col-span-7 aspect-[3/4] overflow-hidden border border-[#3d2419]/25 bg-[#3d2419]"
            >
              <img
                src="/images/vanshika-portrait.jpg"
                alt="Vanshika Babbar — Founder & Creative Director"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div
              data-parallax-frame
              className="col-span-5 mt-8 aspect-[3/4] overflow-hidden border border-[#3d2419]/25 bg-[#2a1810] sm:mt-12"
            >
              <img
                src="/images/mens-atelier.jpg"
                alt="Three generations of men's bespoke tailoring craft inside the VB salon"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div data-reveal className="lg:col-span-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#a57c45] sm:tracking-[0.28em]">
              Our Legacy &amp; Story · Three Generations · Nearly Five Decades
            </p>
            <h2 className="mt-4 font-serif text-3xl font-light leading-[1.08] text-[#3d2419] sm:text-4xl md:text-5xl">
              Inherited Craft.{' '}
              <span className="italic text-[#8a6534]">A New Creative Voice.</span>
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-[1.9] text-[#5c4337] md:text-[15px]">
              <p>
                VB is an extension of a tailoring legacy spanning nearly five decades and three generations. What began with my great-grandfather was carried forward by my grandfather, and then my father—and with VB, I have taken this living family heritage and shaped a creative identity of my own.
              </p>
              <p>
                While the house bears a new name, the craft behind every seam is anything but new. Our handwork techniques, historic mills, cloth archives, and sartorial traditions remain deeply anchored in generations of knowledge—preserving the authenticity of doing things the way they were always meant to be done.
              </p>
              <blockquote className="border-l-2 border-[#c19a5b] pl-5 font-serif text-lg italic leading-[1.65] text-[#3d2419]">
                &ldquo;Stepping into a traditionally male-dominated industry as a woman, my vision is to bring a fresh, contemporary voice to bespoke menswear—honouring where we come from while creating something uniquely our own, where heritage meets creativity and tradition meets modern elegance.&rdquo;
              </blockquote>
            </div>

            <div className="mt-7 grid grid-cols-3 divide-x divide-[#dfd1c2] border border-[#dfd1c2] bg-[#fdfbf8] py-3.5 text-center sm:py-4 sm:text-left">
              <div className="px-2 sm:px-4">
                <p className="font-serif text-lg font-normal text-[#3d2419] sm:text-2xl">
                  ~50 Years
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-[#8a6534] sm:text-[10px] sm:tracking-[0.2em]">
                  3 Generations
                </p>
              </div>
              <div className="px-2 sm:px-4">
                <p className="font-serif text-lg font-normal text-[#3d2419] sm:text-2xl">
                  True Craft
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-[#8a6534] sm:text-[10px] sm:tracking-[0.2em]">
                  Mills &amp; Canvas
                </p>
              </div>
              <div className="px-2 sm:px-4">
                <p className="font-serif text-lg font-normal text-[#3d2419] sm:text-2xl">
                  VB Today
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-[#8a6534] sm:text-[10px] sm:tracking-[0.2em]">
                  Dubai &amp; Delhi
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/about"
                className="border-b-2 border-[#3d2419] pb-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#3d2419] transition-colors hover:border-[#a57c45] hover:text-[#2a1810]"
              >
                Read the Full Legacy →
              </Link>
              <Link
                href="/appointments"
                className="border-b-2 border-[#c19a5b] pb-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#8a6534] transition-colors hover:text-[#3d2419]"
              >
                Book a Private Visit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TWO WAYS TO FIND YOUR PERFECT SUIT — COMPACT ARCHITECTURAL DIPTYCH */}
      <section
        id="pathways"
        className="relative overflow-hidden border-b border-[#dfd1c2] bg-[#f2e9de] py-12 md:py-16"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          {/* Compact Editorial Prologue */}
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#a57c45]">
              La Maison &amp; L&apos;Atelier · Choose Your Journey
            </p>
            <h2 className="mt-2 font-serif text-3xl font-light leading-[1.08] text-[#3d2419] md:text-[42px]">
              Two Ways to Find{' '}
              <span className="italic text-[#8a6534]">Your Perfect Suit.</span>
            </h2>
            <div className="mt-3.5 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[#3d2419]/20" />
              <span className="text-[9px] text-[#a57c45]">◆</span>
              <span className="h-px w-12 bg-[#3d2419]/20" />
            </div>
          </div>

          {/* Balanced Architectural Diptych */}
          <div className="relative mt-8 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Subtle Center Brass Divider on Desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-1/2 top-4 hidden -translate-x-1/2 flex-col items-center lg:flex"
            >
              <div className="h-full w-px bg-gradient-to-b from-transparent via-[#c19a5b]/45 to-transparent" />
              <span className="absolute top-1/2 -translate-y-1/2 bg-[#f2e9de] px-1 py-2 font-serif text-xs italic text-[#8a6534]">
                or
              </span>
            </div>

            {/* PATH I — LA MAISON (CURATED STORE & BLACK LABEL) */}
            <article data-reveal className="group relative flex flex-col lg:col-span-6 lg:pr-5">
              <div className="relative h-56 overflow-hidden border border-[#3d2419]/15 bg-[#1b100b] sm:h-64">
                <img
                  src="/images/pathways/house-store-bg.jpg"
                  alt="Curated brushed-brass tailoring rack holding charcoal, taupe, and espresso bespoke jackets with open-collar shirts"
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-1000 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a0f0a]/60 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 border border-[#faf7f2]/25 bg-[#180d09]/70 px-3 py-1 backdrop-blur-md">
                  <span className="text-[9px] uppercase tracking-[0.26em] text-[#f3e4c7]">
                    Path I · House Store
                  </span>
                </div>
              </div>

              {/* Compact Overlapping Ivory Folio */}
              <div className="relative z-10 -mt-10 mx-4 flex flex-1 flex-col justify-between border border-[#3d2419]/15 bg-[#fdfbf8] p-5 shadow-[0_20px_50px_-20px_rgba(33,19,13,0.2)] sm:mx-6 sm:p-6">
                <div>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-3 select-none font-serif text-5xl font-light text-[#c19a5b]/20"
                  >
                    I
                  </span>

                  <p className="text-[9.5px] font-medium uppercase tracking-[0.26em] text-[#a57c45]">
                    Curated &amp; Black Label Editions
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-light text-[#3d2419]">
                    Discover the Collection.
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c4337]">
                    Shop ready silhouettes by Italian fabric composition, fill your size chart directly, or request private pricing on Black Label pieces.
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#e6dcd0] py-2 text-[11px]">
                    <span className="text-[9.5px] uppercase tracking-[0.18em] text-[#8a6534]">
                      Woven In
                    </span>
                    <span className="text-[#3d2419]">Super 150s Wool · Linen · Silk</span>
                  </div>

                  <div className="mt-4">
                    <Link
                      href="/collections"
                      className="inline-flex w-full items-center justify-between bg-[#3d2419] px-5 py-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#faf7f2] transition-colors duration-300 hover:bg-[#24140d]"
                    >
                      <span>Explore the Collection</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </article>

            {/* PATH II — L'ATELIER (BESPOKE STUDIO & VISITS) */}
            <article data-reveal className="group relative flex flex-col lg:col-span-6 lg:pl-5">
              <div className="relative h-56 overflow-hidden border border-[#c19a5b]/30 bg-[#1a0f0a] sm:h-64">
                <img
                  src="/images/pathways/bespoke-atelier-bg.jpg"
                  alt="Walnut bespoke cutting bench with Italian Super 160s cloth bolts, brass tailor shears, chalk, and patterns"
                  loading="lazy"
                  className="h-full w-full object-cover object-[center_55%] transition-transform duration-1000 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160c08]/75 via-[#160c08]/10 to-transparent" />
                <div className="absolute right-4 top-4 border border-[#d6b680]/40 bg-[#180d09]/75 px-3 py-1 backdrop-blur-md">
                  <span className="text-[9px] uppercase tracking-[0.26em] text-[#d6b680]">
                    Path II · Bespoke Atelier
                  </span>
                </div>

                {/* Live Tactile Cloth Swatch Strip */}
                <div className="absolute inset-x-3 bottom-12 flex items-center justify-between gap-2 border border-[#faf7f2]/15 bg-[#180d09]/70 px-3 py-1.5 backdrop-blur-md sm:inset-x-4 sm:px-3.5">
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#faf7f2]/50 bg-[#3b2419]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[#faf7f2]/50 bg-[#1c2638]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[#faf7f2]/50 bg-[#c9bba6]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[#faf7f2]/50 bg-[#6b212a]" />
                  </div>
                  <span className="truncate text-[8.5px] uppercase tracking-[0.14em] text-[#f3e4c7]/90 sm:text-[9px] sm:tracking-[0.18em]">
                    13 Cloths · Suits &amp; Custom Shirts
                  </span>
                </div>
              </div>

              {/* Compact Overlapping Obsidian Walnut Folio */}
              <div className="relative z-10 -mt-10 mx-4 flex flex-1 flex-col justify-between border border-[#c19a5b]/35 bg-[#1e120d] p-5 text-[#faf7f2] shadow-[0_22px_55px_-20px_rgba(14,7,4,0.65)] sm:mx-6 sm:p-6">
                <div>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-3 select-none font-serif text-5xl font-light text-[#d6b680]/16"
                  >
                    II
                  </span>

                  <p className="text-[9.5px] font-medium uppercase tracking-[0.26em] text-[#d6b680]">
                    Interactive Studio &amp; Visiting Salons
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-light text-[#faf7f2]">
                    Tailored Around You.
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#efe6da]/80">
                    Design bespoke suits and custom shirts live on our studio figure—refining cloths, lapels, collars, and tailoring notes with home fittings.
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#c19a5b]/20 py-2 text-[11px]">
                    <span className="text-[9.5px] uppercase tracking-[0.18em] text-[#d6b680]/85">
                      Private Visits
                    </span>
                    <span className="text-[#faf7f2]">Dubai &amp; New Delhi · Bespoke Notes</span>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5">
                    <Link
                      href="/design"
                      className="inline-flex flex-1 items-center justify-between bg-[#d6b680] px-5 py-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#24140d] transition-colors duration-300 hover:bg-[#faf7f2]"
                    >
                      <span>Open Bespoke Studio</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
                    </Link>
                    <Link
                      href="/appointments"
                      className="shrink-0 self-start border-b border-[#d6b680]/60 pb-1 text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#d6b680] transition-colors hover:border-[#faf7f2] hover:text-[#faf7f2] sm:self-auto"
                    >
                      Private Visit
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COLLECTION — COHESIVE DEEP ESPRESSO GALLERY (DECLUTTERED) */}
      <section
        id="collection"
        className="border-b border-[#3d2419] bg-[#21130d] py-20 text-[#faf7f2] md:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div
            data-reveal
            className="flex flex-col justify-between gap-6 border-b border-[#c19a5b]/25 pb-10 md:flex-row md:items-end"
          >
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#d6b680]">
                The House Edit
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light text-[#faf7f2] md:text-5xl">
                The Collection
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#efe6da]/75">
                Signature tailored silhouettes and Black Label editions crafted with quiet structural precision.
              </p>
            </div>

            <Link
              href="/collections"
              className="inline-flex items-center gap-2.5 border-b border-[#d6b680] pb-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#d6b680] transition-colors hover:border-[#faf7f2] hover:text-[#faf7f2]"
            >
              <span>Browse Full Collection</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 sm:mt-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {featured.map((item) => (
              <article
                key={item.slug}
                data-reveal
                className="group flex flex-col"
              >
                <Link
                  href={`/collections/${item.slug}`}
                  className="relative aspect-[4/5] overflow-hidden border border-[#c19a5b]/20 bg-[#170c08]"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="pt-5">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#d6b680]/85">
                    {item.category} · {item.color}
                  </p>
                  <Link href={`/collections/${item.slug}`}>
                    <h3 className="mt-2 font-serif text-2xl font-light text-[#faf7f2] transition-colors group-hover:text-[#d6b680]">
                      {item.name}
                    </h3>
                  </Link>
                  <div className="mt-3 flex items-center justify-between border-t border-[#c19a5b]/15 pt-3">
                    <span className="text-xs tracking-wide text-[#efe6da]/80">
                      {item.isBlackLabel ? 'Black Label · Price Upon Request' : item.priceDisplay}
                    </span>
                    <Link
                      href={`/collections/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#d6b680] transition-colors hover:text-[#faf7f2]"
                    >
                      <span>{item.isBlackLabel ? 'Get Pricing' : 'View Piece'}</span>
                      <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BRANDS & HOUSES WE HAVE WORKED WITH (BELOW THE COLLECTION) */}
      <section
        id="brands"
        className="border-b border-[#dfd1c2] bg-[#f5efe6] py-20 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div
            data-reveal
            className="flex flex-col justify-between gap-6 border-b border-[#3d2419]/15 pb-9 md:flex-row md:items-end"
          >
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#a57c45]">
                Provenance &amp; Collaborations
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light text-[#3d2419] md:text-5xl">
                Brands &amp; Houses{' '}
                <span className="italic text-[#8a6534]">We Have Worked With</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5c4337]">
                From storied European textile mills behind our cloth library to private executive, hospitality, and styling partnerships across Dubai and New Delhi.
              </p>
            </div>

            <Link
              href="/brands"
              className="inline-flex shrink-0 items-center gap-2 border-b border-[#3d2419] pb-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#3d2419] transition-colors hover:border-[#a57c45] hover:text-[#8a6534]"
            >
              <span>Full House Directory</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {BRAND_HOUSES.map((partner) => (
              <article
                key={partner.id}
                data-reveal
                className="group flex flex-col justify-between border border-[#3d2419]/15 bg-[#fdfbf8] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c19a5b] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#e8dfd4] pb-3.5">
                    <span className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#8a6534]">
                      {partner.type}
                    </span>
                    <span className="font-serif text-sm italic text-[#c19a5b]">
                      {partner.index}
                    </span>
                  </div>

                  {/* Original Font & Brand Crest Plaque */}
                  <div className="mt-5 flex min-h-[108px] items-center justify-center border border-[#efe6da] bg-[#faf7f2] px-4 py-5 transition-colors group-hover:border-[#c19a5b]/60">
                    <BrandHouseLogo id={partner.id} />
                  </div>

                  <p className="mt-4 text-xs leading-[1.8] text-[#5c4337]">
                    {partner.detail}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between pt-2 text-[10px] uppercase tracking-[0.22em] text-[#8a6534]/80">
                  <span>{partner.founded}</span>
                  <span className="h-px w-8 bg-[#c19a5b]/50 transition-all duration-300 group-hover:w-12 group-hover:bg-[#3d2419]" />
                </div>
              </article>
            ))}
          </div>

          <div
            data-reveal
            className="mt-6 flex flex-col justify-between gap-4 border border-[#3d2419]/15 bg-[#fdfbf8] px-7 py-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#c19a5b]/60 bg-[#3d2419] font-serif text-sm tracking-wider text-[#d6b680]">
                VB
              </span>
              <div>
                <p className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-[#8a6534]">
                  House Collaborations · Dubai &amp; New Delhi
                </p>
                <p className="mt-0.5 font-serif text-xl font-light text-[#3d2419]">
                  Executive, Club &amp; Salon Partners
                </p>
              </div>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-[#5c4337]">
              Private wardrobe capsules, visiting club residencies, and bespoke commissions curated with leading hospitality &amp; advisory houses.
            </p>
          </div>
        </div>
      </section>

      {/* 5. ITALIAN FABRICS, INDIAN CRAFTSMANSHIP */}
      <section
        id="craft"
        className="border-b border-[#dfd1c2] bg-[#faf7f2] py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div data-reveal className="mx-auto max-w-3xl text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#a57c45]">
              Material &amp; Handwork
            </p>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.08] text-[#3d2419] md:text-6xl">
              Italian Fabrics. Indian Craftsmanship.
            </h2>
            <p className="mt-5 text-sm leading-[1.9] text-[#5c4337] md:text-base">
              Cloth woven in storied textile traditions is shaped through hours of hand-basting, canvas building, and finishing by master Indian tailors.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-2">
            <div data-reveal className="border border-[#3d2419]/20 bg-[#f3eae0] p-5">
              <div
                data-parallax-frame
                className="aspect-[16/10] overflow-hidden border border-[#3d2419]/15 bg-[#2a1810]"
              >
                <img
                  src="/images/process-fabric.png"
                  alt="Selected Italian suiting cloths"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="px-2 pb-2 pt-5">
                <span className="inline-block bg-[#3d2419] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-[#d6b680]">
                  01 · Cloth Curation
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal text-[#3d2419]">
                  Suitings Selected for Movement &amp; Climate
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5c4337]">
                  Fine wools, crisp silks, and breathable weaves chosen thoughtfully so each suit holds structure naturally in both Dubai warmth and cool evenings.
                </p>
              </div>
            </div>

            <div data-reveal className="border border-[#3d2419]/20 bg-[#f3eae0] p-5">
              <div
                data-parallax-frame
                className="aspect-[16/10] overflow-hidden border border-[#3d2419]/15 bg-[#2a1810]"
              >
                <img
                  src="/images/craft-handstitch.png"
                  alt="Hand-stitched collar and canvas work by master tailors"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="px-2 pb-2 pt-5">
                <span className="inline-block bg-[#3d2419] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-[#d6b680]">
                  02 · Hand Construction
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal text-[#3d2419]">
                  Measured Indian Craftsmanship in Every Seam
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5c4337]">
                  Collar pad-stitching, canvas balance, and buttonhole finishing completed patiently by hand in an atelier steeped in fifty years of practice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL CUSTOM STUDIO & CONVERSION SECTION */}
      <section
        id="atelier"
        className="bg-[#f3eae0] py-20 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-6 md:px-12">
          <div className="grid items-center gap-8 border border-[#3d2419]/20 bg-[#fdfbf8] p-6 shadow-sm sm:p-8 md:p-14 lg:grid-cols-12 lg:gap-14">
            <div data-reveal className="lg:col-span-7">
              <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#a57c45] sm:tracking-[0.28em]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#a57c45]" strokeWidth={1.5} />
                <span>Custom Suits &amp; Shirts · Begin Your Experience</span>
              </div>
              <h2 className="mt-4 font-serif text-3xl font-light leading-[1.08] text-[#3d2419] sm:text-4xl md:text-5xl">
                Design Your Custom Suit, or Begin Privately.
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-[1.9] text-[#5c4337] md:text-base">
                Customise across curated Italian cloths, lapels, tailored shirts, pockets, linings, horn buttons, and personal comments in our live interactive studio—or confirm a private visiting appointment in Dubai or Delhi.
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3.5 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href="/design"
                  className="inline-flex items-center justify-center gap-3 border border-[#3d2419] bg-[#3d2419] px-6 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#faf7f2] transition-colors duration-300 hover:bg-[#2a1810] sm:px-7"
                >
                  <span>Open Custom Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
                <Link
                  href="/appointments"
                  className="inline-flex items-center justify-center gap-3 border border-[#3d2419]/35 bg-transparent px-6 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#3d2419] transition-colors duration-300 hover:border-[#3d2419] hover:bg-[#3d2419] hover:text-[#faf7f2] sm:px-7"
                >
                  <span>Book a Private Appointment</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
                <Link
                  href="/collections"
                  className="inline-flex items-center justify-center gap-2 border-b border-[#3d2419]/40 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#3d2419] transition-colors hover:border-[#a57c45] hover:text-[#a57c45] sm:justify-start"
                >
                  <span>Shop the Collection</span>
                  <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            <div data-reveal className="lg:col-span-5">
              <div
                data-parallax-frame
                className="aspect-[4/3] overflow-hidden border border-[#3d2419]/25 bg-[#3d2419]"
              >
                <img
                  src="/images/craft-pattern.png"
                  alt="Bespoke chalk drafting for men's suit pattern on the cutting table"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
