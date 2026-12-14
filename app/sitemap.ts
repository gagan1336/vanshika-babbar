import type { MetadataRoute } from 'next'
import { BRAND } from '@/lib/brand-config'
import { JOURNAL_ARTICLES } from '@/lib/journal-data'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BRAND.siteUrl.replace(/\/$/, '')
  const now = new Date()

  const staticRoutes = [
    '',
    '/about',
    '/services',
    '/collections',
    '/design',
    '/brands',
    '/journal',
    '/appointments',
    '/contact',
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.85,
  }))

  const journalRoutes = JOURNAL_ARTICLES.map((article) => ({
    url: `${base}/journal/${article.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticRoutes, ...journalRoutes]
}
