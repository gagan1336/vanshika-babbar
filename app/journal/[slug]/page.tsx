import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { JOURNAL_ARTICLES } from '@/lib/journal-data'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppEnquiryButton } from '@/components/whatsapp-concierge'

export async function generateStaticParams() {
  return JOURNAL_ARTICLES.map((article) => ({ slug: article.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug)
  if (!article) return { title: 'Article Not Found' }
  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.keywords,
    alternates: {
      canonical: `/journal/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [article.image],
    },
  }
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug)
  if (!article) notFound()

  return (
    <>
      <SiteNav />
      <main className="bg-ivory pt-28">
        <article className="mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-20">
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-taupe transition-colors hover:text-chocolate"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Atelier Journal</span>
          </Link>

          <div className="mt-8 flex items-center gap-3 text-[10px] uppercase tracking-luxe text-gold">
            <span>{article.publishedLabel}</span>
            <span>·</span>
            <span>{article.category}</span>
            <span>·</span>
            <span className="text-taupe">{article.readingTime}</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-chocolate sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>

          <p className="mt-6 text-[17px] leading-[1.8] text-taupe">{article.excerpt}</p>

          <div className="mt-10 aspect-[16/10] overflow-hidden border border-chocolate/15 bg-chocolate">
            <img
              src={article.image}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mt-12 space-y-6 border-b border-chocolate/15 pb-14 text-[16px] leading-[1.95] text-chocolate/90">
            {article.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Conversion Footer on Article */}
          <div className="mt-12 border border-chocolate/15 bg-alabaster p-8 sm:p-10">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Private Consultation · Dubai &amp; Delhi
            </span>
            <h2 className="mt-2 font-serif text-3xl font-light text-chocolate">
              Discuss your bespoke wardrobe with our atelier.
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-taupe">
              Every commission is guided personally around your schedule, climate, and
              tailoring preferences.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-2.5 border border-chocolate bg-chocolate px-6 py-3.5 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-chocolate-deep"
              >
                <span>Book Appointment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <WhatsAppEnquiryButton
                label="WhatsApp Concierge"
                context={`Reading journal note: ${article.title}.`}
                variant="outline"
              />
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  )
}
