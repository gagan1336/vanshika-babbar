import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BRAND } from '@/lib/brand-config'

const ATELIER_LINKS = [
  { href: '/collections', label: 'Collection' },
  { href: '/design', label: 'Custom Suits' },
  { href: '/services', label: 'Services' },
  { href: '/appointments', label: 'Appointments' },
] as const

const HOUSE_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/brands', label: 'Brands' },
  { href: '/journal', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
] as const

const VISITING_CITIES = [
  {
    city: 'Dubai, UAE',
    note: 'Confirmed home, office & hotel visits',
  },
  {
    city: 'New Delhi, India',
    note: 'Confirmed residence & office visits',
  },
] as const

export function SiteFooter() {
  const hasPhone = Boolean(BRAND.contactPhone?.trim())
  const hasEmail = Boolean(BRAND.contactEmail?.trim())

  return (
    <footer className="border-t border-[#c19a5b]/25 bg-[#1b0f0a] text-[#faf7f2]">
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-14 sm:px-10 sm:pb-10 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: House Lockup & Concierge CTA */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-block text-2xl font-medium tracking-wide text-[#faf7f2] transition-opacity hover:opacity-85 sm:text-[28px]"
              style={{ fontFamily: 'var(--font-cinzel), "Cinzel", Georgia, serif' }}
            >
              Vanshika <span className="italic text-[#d6b680]">Babbar</span>
            </Link>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#faf7f2]/65">
              Private visiting bespoke tailoring and personal wardrobe curation
              for Dubai and New Delhi.
            </p>

            {(hasPhone || hasEmail) && (
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#faf7f2]/75">
                {hasPhone && (
                  <a
                    href={`tel:${BRAND.contactPhone.replace(/[^+\d]/g, '')}`}
                    className="transition-colors hover:text-[#d6b680]"
                  >
                    {BRAND.contactPhone}
                  </a>
                )}
                {hasEmail && (
                  <a
                    href={`mailto:${BRAND.contactEmail}`}
                    className="transition-colors hover:text-[#d6b680]"
                  >
                    {BRAND.contactEmail}
                  </a>
                )}
              </div>
            )}

            <div className="mt-6">
              <Link
                href="/appointments"
                className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#d6b680] transition-colors hover:text-[#faf7f2]"
              >
                <span>Request Visiting Appointment</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Middle: Organized 2-Column Navigation */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d6b680]/80">
                Atelier
              </p>
              <ul className="mt-4 space-y-2.5">
                {ATELIER_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#faf7f2]/75 transition-colors hover:text-[#faf7f2]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d6b680]/80">
                The House
              </p>
              <ul className="mt-4 space-y-2.5">
                {HOUSE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#faf7f2]/75 transition-colors hover:text-[#faf7f2]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Visiting Service Cities */}
          <div className="lg:col-span-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d6b680]/80">
              Private Service
            </p>
            <div className="mt-4 space-y-4">
              {VISITING_CITIES.map((loc) => (
                <div key={loc.city}>
                  <p className="font-serif text-base font-light text-[#faf7f2]">
                    {loc.city}
                  </p>
                  <p className="mt-0.5 text-xs text-[#faf7f2]/55">{loc.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#faf7f2]/10 pt-6 text-[11px] uppercase tracking-[0.2em] text-[#faf7f2]/45 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND.name}
          </p>
          <div className="flex items-center gap-6">
            <span>Dubai · New Delhi</span>
            <Link
              href="/admin"
              className="transition-colors hover:text-[#d6b680]"
            >
              Client Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
