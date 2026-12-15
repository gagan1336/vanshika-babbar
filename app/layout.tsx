import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cinzel, Cormorant_Garamond, Jost, Montserrat, Pinyon_Script } from 'next/font/google'
import { BRAND } from '@/lib/brand-config'
import { buildBrandJsonLd } from '@/lib/structured-data'
import { UtmTracker } from '@/components/utm-tracker'
import { SmoothScroll } from '@/components/smooth-scroll'
import { StoreCartDrawer } from '@/components/store-cart-drawer'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-jost',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
})

const pinyonScript = Pinyon_Script({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-pinyon',
  display: 'swap',
})

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cinzel',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: 'Vanshika Babbar — Luxury Bespoke Tailoring & Personal Styling | Dubai & Delhi',
    template: '%s | Vanshika Babbar',
  },
  description:
    'Over 50 years of family tailoring heritage. Vanshika Babbar unites fine Italian fabrics with Indian bespoke craftsmanship and personal styling in Dubai and Delhi.',
  keywords: [
    'Bespoke suits',
    'Italian suits',
    'Business styling',
    'Business suits',
    'Formalwear',
    'Personal styling Dubai',
    'Bespoke tailor Delhi',
    'Vanshika Babbar',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BRAND.siteUrl,
    siteName: 'Vanshika Babbar',
    title: 'Vanshika Babbar — Luxury Bespoke Tailoring & Personal Styling',
    description:
      'Over 50 years of family heritage. Italian cloth and Indian bespoke craftsmanship for discerning clients in Dubai and Delhi.',
    images: [
      {
        url: '/images/hd-4.jpg',
        width: 1200,
        height: 1500,
        alt: 'Vanshika Babbar bespoke tailoring editorial portrait',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vanshika Babbar — Bespoke Tailoring & Personal Styling',
    description:
      'Heritage bespoke suits, Italian fabrics, and personal styling in Dubai and Delhi.',
    images: ['/images/hd-4.jpg'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f2eee5',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const jsonLd = buildBrandJsonLd()

  return (
    <html
      lang="en"
      className={`bg-ivory text-chocolate ${cormorant.variable} ${jost.variable} ${montserrat.variable} ${pinyonScript.variable} ${cinzel.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-gold selection:text-chocolate-deep">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <UtmTracker />
        <SmoothScroll>
          {children}
          <StoreCartDrawer paymentGatewayConfigured={BRAND.paymentGatewayConfigured} />
        </SmoothScroll>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
