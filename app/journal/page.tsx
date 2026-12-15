import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { JOURNAL_ARTICLES, REEL_TEMPLATES } from '@/lib/journal-data'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppBandSection } from '@/components/home-sections'

export const metadata: Metadata = {
  title: 'Atelier Journal — Bespoke Suit Guides, Italian Fabrics & Styling',
  description:
    'Editorial essays and visual guides on bespoke suits, business styling, Italian fabric education, wardrobe planning, and behind-the-scenes Indian craftsmanship.',
  alternates: {
    canonical: '/journal',
  },
}

export default function JournalPage() {
  return (
    <>
      <SiteNav />
      <main className="pt-18 sm:pt-24">
        {/* Hero */}
        <section className="bg-chocolate py-14 text-ivory sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Editorial &amp; Content Studio
            </span>
            <h1 className="mt-5 max-w-4xl font-serif text-4xl font-light leading-[1.02] text-ivory sm:text-6xl lg:text-7xl">
              The Atelier Journal{' '}
              <span className="italic text-gold-light">&amp; Styling Guides</span>
            </h1>
            <p className="mt-7 max-w-2xl text-[15px] leading-[1.9] text-ivory/75">
              Essays on suit proportion, business dressing across Dubai and New Delhi,
              Italian cloth education, and behind-the-scenes Indian craftsmanship.
            </p>
          </div>
        </section>

        {/* Editorial Articles */}
        <section className="bg-ivory py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
            <div className="mb-12 border-b border-chocolate/12 pb-6">
              <span className="text-[10px] uppercase tracking-luxe text-gold">
                Published &amp; Expandable Editorial Library
              </span>
              <h2 className="mt-2 font-serif text-3xl font-light text-chocolate sm:text-4xl">
                Guides &amp; Craftsmanship Stories
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
              {JOURNAL_ARTICLES.map((article) => (
                <article
                  key={article.slug}
                  className="flex flex-col justify-between border border-chocolate/12 bg-alabaster"
                >
                  <div>
                    <Link href={`/journal/${article.slug}`} className="block overflow-hidden">
                      <div className="aspect-[16/11] overflow-hidden bg-chocolate">
                        <img
                          src={article.image}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                        />
                      </div>
                    </Link>
                    <div className="p-7">
                      <div className="flex items-center gap-3 text-[9px] uppercase tracking-luxe text-gold">
                        <span>{article.category}</span>
                        <span className="text-chocolate/30">·</span>
                        <span className="text-taupe">{article.readingTime}</span>
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-light leading-snug text-chocolate">
                        <Link
                          href={`/journal/${article.slug}`}
                          className="transition-colors hover:text-gold"
                        >
                          {article.title}
                        </Link>
                      </h3>
                      <p className="mt-3 text-[13px] leading-[1.75] text-taupe">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-7 pb-7">
                    <Link
                      href={`/journal/${article.slug}`}
                      className="inline-flex items-center gap-2 border-b border-chocolate/25 pb-1 text-[10px] uppercase tracking-luxe text-chocolate transition-colors hover:border-gold hover:text-gold"
                    >
                      <span>Read Editorial</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Reusable Social & Instagram Reels Visual Templates */}
        <section className="border-t border-chocolate/12 bg-beige/55 py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
            <div className="max-w-3xl">
              <span className="text-[10px] uppercase tracking-luxe text-gold">
                Reels &amp; Social Campaign Architecture
              </span>
              <h2 className="mt-3 font-serif text-4xl font-light text-chocolate sm:text-5xl">
                Reusable Visual Templates for Instagram Reels
              </h2>
              <p className="mt-4 text-[14px] leading-[1.85] text-taupe">
                Structured 9:16 editorial storyboards designed for Agency X social campaigns.
                Every destination link carries pre-configured UTM attribution straight into our
                enquiry and appointment pipeline.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {REEL_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-col justify-between border border-chocolate/15 bg-chocolate p-7 text-ivory"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-ivory/15 pb-4 text-[9px] uppercase tracking-luxe text-gold">
                      <span>{tpl.id}</span>
                      <span>{tpl.format}</span>
                    </div>

                    {/* Visual 9:16 Frame Blueprint */}
                    <div className="mt-6 border border-gold/30 bg-chocolate-deep p-6">
                      <span className="text-[8px] uppercase tracking-luxe text-gold/80">
                        {tpl.pillar}
                      </span>
                      <p className="mt-4 font-serif text-2xl font-light italic leading-snug text-ivory">
                        {tpl.hook}
                      </p>
                      <div className="mt-6 h-px w-12 bg-gold/50" />
                      <p className="mt-4 text-[12px] leading-relaxed text-ivory/70">
                        {tpl.visualDirection}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      href={tpl.ctaDestination}
                      className="inline-flex w-full items-center justify-between border border-gold/40 px-4 py-3 text-[10px] uppercase tracking-luxe text-gold-light transition-colors hover:bg-gold hover:text-chocolate-deep"
                    >
                      <span>Test Campaign Landing Path</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <WhatsAppBandSection />
      </main>
      <SiteFooter />
    </>
  )
}
