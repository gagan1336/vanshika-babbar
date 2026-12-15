'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react'
import { useStoreCartStore } from '@/lib/use-store-cart'

function NavStoreCartTrigger({
  useLightText,
  compact = false,
}: {
  useLightText: boolean
  compact?: boolean
}) {
  const [hydrated, setHydrated] = useState(false)
  const items = useStoreCartStore((s) => s.items)
  const setCartOpen = useStoreCartStore((s) => s.setCartOpen)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const count = hydrated ? items.reduce((acc, item) => acc + item.qty, 0) : 0

  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={`Open store shopping bag (${count} items)`}
      className={`inline-flex items-center gap-1.5 border text-[10px] uppercase tracking-luxe transition-all duration-300 ${
        compact ? 'h-10 px-3' : 'gap-2 px-3.5 py-2.5'
      } ${
        useLightText
          ? 'border-ivory/35 text-ivory hover:border-gold hover:text-gold'
          : 'border-sand-line text-chocolate hover:border-chocolate'
      }`}
    >
      <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
      <span>{compact ? (count > 0 ? count : 'Bag') : `Bag${count > 0 ? ` (${count})` : ''}`}</span>
    </button>
  )
}

const COLLECTIONS_DROPDOWN_LINKS = [
  { label: 'Sports Jackets', href: '/collections?category=Sports+Jackets' },
  { label: 'Single Breasted', href: '/collections?category=Single+Breasted' },
  { label: 'Double Breasted', href: '/collections?category=Double+Breasted' },
  { label: 'Shirts', href: '/collections?category=Shirts' },
]

const NAV_LINKS = [
  { label: 'Custom Suits', href: '/design' },
]

const HOUSE_DROPDOWN_LINKS = [
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Brands', href: '/brands' },
]

export function SiteNav({ darkHero = false }: { darkHero?: boolean }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [houseOpen, setHouseOpen] = useState(false)
  const collectionsRef = useRef<HTMLDivElement>(null)
  const houseRef = useRef<HTMLDivElement>(null)
  const collectionsTimerRef = useRef<number | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setCollectionsOpen(false)
    setHouseOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!collectionsOpen) return
    const onDocDown = (e: PointerEvent) => {
      if (collectionsRef.current && !collectionsRef.current.contains(e.target as Node)) {
        setCollectionsOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCollectionsOpen(false)
    }
    document.addEventListener('pointerdown', onDocDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [collectionsOpen])

  useEffect(() => {
    if (!houseOpen) return
    const onDocDown = (e: PointerEvent) => {
      if (houseRef.current && !houseRef.current.contains(e.target as Node)) {
        setHouseOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHouseOpen(false)
    }
    document.addEventListener('pointerdown', onDocDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [houseOpen])

  useEffect(() => {
    return () => {
      if (collectionsTimerRef.current) window.clearTimeout(collectionsTimerRef.current)
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  const openCollections = () => {
    if (collectionsTimerRef.current) window.clearTimeout(collectionsTimerRef.current)
    setCollectionsOpen(true)
  }

  const scheduleCloseCollections = () => {
    if (collectionsTimerRef.current) window.clearTimeout(collectionsTimerRef.current)
    collectionsTimerRef.current = window.setTimeout(() => setCollectionsOpen(false), 140)
  }

  const openHouse = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    setHouseOpen(true)
  }

  const scheduleCloseHouse = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => setHouseOpen(false), 140)
  }

  const collectionsActive =
    pathname === '/collections' || pathname.startsWith('/collections/')
  const houseActive = HOUSE_DROPDOWN_LINKS.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  )

  const useLightText = darkHero && !scrolled && !open

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled
          ? 'border-b border-chocolate/10 bg-ivory/95 backdrop-blur-md'
          : darkHero
            ? 'border-b border-ivory/10 bg-chocolate-deep/35 backdrop-blur-sm'
            : 'border-b border-chocolate/10 bg-ivory/95 backdrop-blur-md'
          }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3.5 sm:px-10 md:py-5"
        >
          {/* Monogram & House Title */}
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 focus:outline-none sm:gap-3.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-300 sm:h-10 sm:w-10 ${useLightText
                ? 'border-gold/60 bg-chocolate-deep/80 text-ivory group-hover:border-gold'
                : 'border-chocolate bg-chocolate text-ivory group-hover:border-gold group-hover:bg-chocolate-deep'
                }`}
            >
              <span
                className="text-xs font-medium tracking-wider sm:text-sm"
                style={{ fontFamily: 'var(--font-cinzel), "Cinzel", Georgia, serif' }}
              >
                VB
              </span>
            </div>
            <div className="flex min-w-0 flex-col leading-none">
              <span
                className={`truncate text-base font-medium tracking-wide transition-colors duration-300 sm:text-xl ${useLightText ? 'text-ivory' : 'text-chocolate'
                  }`}
                style={{ fontFamily: 'var(--font-cinzel), "Cinzel", Georgia, serif' }}
              >
                Vanshika Babbar
              </span>
              <span
                className={`mt-1 truncate text-[8.5px] uppercase tracking-[0.2em] transition-colors duration-300 sm:text-[9px] sm:tracking-luxe ${useLightText ? 'text-ivory/65' : 'text-taupe'
                  }`}
              >
                Dubai · Delhi
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden items-center gap-8 lg:flex">
            <div
              ref={collectionsRef}
              className="relative flex items-center gap-1"
              onMouseEnter={openCollections}
              onMouseLeave={scheduleCloseCollections}
            >
              <Link
                href="/collections"
                className={`relative text-[10px] uppercase tracking-luxe transition-colors duration-300 ${
                  useLightText
                    ? collectionsActive || collectionsOpen
                      ? 'text-gold'
                      : 'text-ivory/80 hover:text-ivory'
                    : collectionsActive || collectionsOpen
                      ? 'font-medium text-chocolate'
                      : 'text-taupe hover:text-chocolate'
                }`}
              >
                Collections
                <span
                  className={`absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-300 ${
                    collectionsActive ? 'w-full' : 'w-0'
                  }`}
                />
              </Link>
              <button
                type="button"
                aria-expanded={collectionsOpen}
                aria-haspopup="menu"
                aria-label="Toggle Collections sub-menu"
                onClick={() => setCollectionsOpen((v) => !v)}
                className={`cursor-pointer p-0.5 transition-colors ${
                  useLightText ? 'text-ivory/80 hover:text-ivory' : 'text-taupe hover:text-chocolate'
                }`}
              >
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${collectionsOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.6}
                />
              </button>

              <div
                role="menu"
                className={`absolute left-0 top-full z-50 mt-3 min-w-[200px] border border-chocolate/15 bg-ivory py-1.5 shadow-xl transition-all duration-200 ${
                  collectionsOpen
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                {COLLECTIONS_DROPDOWN_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setCollectionsOpen(false)}
                    className="block px-5 py-2.5 text-[10px] uppercase tracking-luxe text-chocolate/80 transition-colors hover:bg-beige/70 hover:text-chocolate"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(`${item.href}/`))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-[10px] uppercase tracking-luxe transition-colors duration-300 ${useLightText
                    ? active
                      ? 'text-gold'
                      : 'text-ivory/80 hover:text-ivory'
                    : active
                      ? 'text-chocolate font-medium'
                      : 'text-taupe hover:text-chocolate'
                    }`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-300 ${active ? 'w-full' : 'w-0'
                      }`}
                  />
                </Link>
              )
            })}

            <div
              ref={houseRef}
              className="relative"
              onMouseEnter={openHouse}
              onMouseLeave={scheduleCloseHouse}
            >
              <button
                type="button"
                aria-expanded={houseOpen}
                aria-haspopup="menu"
                onClick={() => setHouseOpen((v) => !v)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 text-[10px] uppercase tracking-luxe transition-colors duration-300 ${
                  useLightText
                    ? houseActive || houseOpen
                      ? 'text-gold'
                      : 'text-ivory/80 hover:text-ivory'
                    : houseActive || houseOpen
                      ? 'font-medium text-chocolate'
                      : 'text-taupe hover:text-chocolate'
                }`}
              >
                <span>The House</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${houseOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.6}
                />
                <span
                  className={`absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-300 ${
                    houseActive ? 'w-full' : 'w-0'
                  }`}
                />
              </button>

              <div
                role="menu"
                className={`absolute left-0 top-full z-50 mt-3 min-w-[180px] border border-chocolate/15 bg-ivory py-1.5 shadow-xl transition-all duration-200 ${
                  houseOpen
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                {HOUSE_DROPDOWN_LINKS.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setHouseOpen(false)}
                      className={`block px-5 py-2.5 text-[10px] uppercase tracking-luxe transition-colors ${
                        active
                          ? 'bg-beige font-medium text-chocolate'
                          : 'text-chocolate/80 hover:bg-beige/70 hover:text-chocolate'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Primary CTA & Store Bag */}
          <div className="hidden items-center gap-3 lg:flex">
            <NavStoreCartTrigger useLightText={useLightText} />
            <Link
              href="/appointments"
              className={`border px-5 py-2.5 text-[10px] uppercase tracking-luxe transition-all duration-300 ${useLightText
                ? 'border-gold/70 bg-chocolate/70 text-ivory hover:bg-gold hover:text-chocolate-deep'
                : 'border-chocolate bg-chocolate text-ivory hover:border-chocolate-deep hover:bg-chocolate-deep'
                }`}
            >
              Book Private Appointment
            </Link>
          </div>

          {/* Mobile & Tablet Quick Controls */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <NavStoreCartTrigger useLightText={useLightText} compact />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={`inline-flex h-10 w-10 items-center justify-center border transition-colors ${useLightText
                ? 'border-ivory/25 text-ivory'
                : 'border-chocolate/20 text-chocolate'
                }`}
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet Navigation Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between gap-6 overflow-y-auto bg-chocolate px-6 pb-8 pt-24 text-ivory sm:px-10 sm:pt-28 lg:hidden"
          >
            <div className="flex flex-col">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="border-b border-ivory/10 py-3 font-serif text-xl font-light text-ivory transition-colors hover:text-gold sm:py-3.5 sm:text-2xl"
              >
                Home
              </Link>
              <div className="border-b border-ivory/10 py-3 sm:py-3.5">
                <Link
                  href="/collections"
                  onClick={() => setOpen(false)}
                  className="block font-serif text-xl font-light text-ivory transition-colors hover:text-gold sm:text-2xl"
                >
                  Collections
                </Link>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 pl-3">
                  {COLLECTIONS_DROPDOWN_LINKS.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setOpen(false)}
                      className="text-[11px] uppercase tracking-[0.18em] text-gold-light/90 transition-colors hover:text-ivory"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
              {[...NAV_LINKS, ...HOUSE_DROPDOWN_LINKS].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-ivory/10 py-3 font-serif text-xl font-light text-ivory transition-colors hover:text-gold sm:py-3.5 sm:text-2xl"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-center">
                <NavStoreCartTrigger useLightText />
              </div>
              <Link
                href="/appointments"
                onClick={() => setOpen(false)}
                className="block w-full border border-gold bg-gold px-6 py-3.5 text-center text-[11px] uppercase tracking-luxe text-chocolate-deep"
              >
                Book Private Appointment
              </Link>
              <p className="text-center text-[10px] uppercase tracking-luxe text-ivory/50">
                Over 50 Years of Tailoring Heritage · Dubai &amp; Delhi
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
