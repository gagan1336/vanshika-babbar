import type { ReactNode } from 'react'

export type BrandHouseId = 'zegna' | 'loro-piana' | 'dormeuil' | 'holland-sherry'

export interface BrandHousePartner {
  id: BrandHouseId
  index: string
  type: string
  name: string
  origin: string
  founded: string
  detail: string
  signatureCloths: string
}

export const BRAND_HOUSES: readonly BrandHousePartner[] = [
  {
    id: 'zegna',
    index: '01',
    type: 'Cloth House · Trivero',
    name: 'Zegna',
    origin: 'Trivero & Biella, Italy',
    founded: 'Est. 1910',
    detail:
      'Trofeo, 15Milmil15 superfine worsteds, and Oasi Cashmere suitings milled in the Biella Alps with extraordinary drape and crease recovery.',
    signatureCloths: 'Trofeo · 15Milmil15 · Traveller · Oasi Cashmere',
  },
  {
    id: 'loro-piana',
    index: '02',
    type: 'Cloth House · Quarona',
    name: 'Loro Piana',
    origin: 'Quarona & Biella, Italy',
    founded: 'Est. 1924',
    detail:
      'Superfine merino, Tasmanian & Wish® wools, and silk-linen summer suitings woven in northern Italy for breathable executive tailoring.',
    signatureCloths: 'Tasmanian® · Australis® · Summertime · Silk Air',
  },
  {
    id: 'dormeuil',
    index: '03',
    type: 'Textile House · Paris',
    name: 'Dormeuil',
    origin: 'Paris & Huddersfield',
    founded: 'Est. 1842',
    detail:
      'High-twist Amadeus & Tonik wool architectural weaves and crisp formal baratheas chosen for poised structure across Dubai and New Delhi.',
    signatureCloths: 'Amadeus 365 · Tonik Wool · Royal Q · Barathea',
  },
  {
    id: 'holland-sherry',
    index: '04',
    type: 'Savile Row Cloth · London',
    name: 'Holland & Sherry',
    origin: 'Savile Row, London',
    founded: 'Est. 1836',
    detail:
      'Rich dinner cloths, ceremonial velvets, and heritage Savile Row worsteds tailored for boardrooms and milestone evening commissions.',
    signatureCloths: 'Savile Row Worsteds · Snowy River · Victory · Ceremonial',
  },
] as const

function ZegnaLogoMark() {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 text-center">
      {/* Zegna signature double-track "Our Road" vicuna-gold & espresso emblem */}
      <svg
        viewBox="0 0 120 26"
        className="h-5 w-24"
        fill="none"
        aria-hidden="true"
      >
        <rect x="4" y="6" width="112" height="5" fill="#B87A4B" />
        <rect x="4" y="15" width="112" height="5" fill="#2A1810" />
        <rect x="52" y="3" width="16" height="20" fill="#FDFBF8" />
        <path
          d="M54 7H66L54 19H66"
          stroke="#1C120E"
          strokeWidth="2.1"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      <span
        style={{ fontFamily: 'var(--font-montserrat), sans-serif' }}
        className="text-[18px] font-bold uppercase tracking-[0.24em] text-[#1C120E] leading-none sm:text-[22px] sm:tracking-[0.28em]"
      >
        ZEGNA
      </span>
      <span className="text-[8px] font-medium uppercase tracking-[0.34em] text-[#8a6534]">
        Trivero · Italy · Est. 1910
      </span>
    </div>
  )
}

function LoroPianaLogoMark() {
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 text-center">
      {/* Loro Piana aristocratic Italian heraldic coat-of-arms crest */}
      <svg
        viewBox="0 0 64 36"
        className="h-7 w-12 text-[#3d2419]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Crown / Coronet */}
        <path d="M24 10L26 5L32 8L38 5L40 10Z" stroke="#a57c45" />
        <circle cx="26" cy="4.2" r="0.8" fill="#a57c45" stroke="none" />
        <circle cx="32" cy="3.6" r="0.9" fill="#a57c45" stroke="none" />
        <circle cx="38" cy="4.2" r="0.8" fill="#a57c45" stroke="none" />
        {/* Heraldic shield */}
        <path d="M23 13H41V22C41 27.5 32 32 32 32C32 32 23 27.5 23 22V13Z" />
        <path d="M23 19.5H41M32 13V31.5" strokeOpacity="0.45" />
        {/* Laurel / botanical supporters */}
        <path d="M19 15C15 18 15 25 21 29" stroke="#a57c45" />
        <path d="M45 15C49 18 49 25 43 29" stroke="#a57c45" />
      </svg>
      <span
        style={{ fontFamily: 'var(--font-pinyon), Georgia, cursive' }}
        className="text-[26px] font-normal leading-[0.95] text-[#2A1810] sm:text-[32px]"
      >
        Loro Piana
      </span>
      <span
        style={{ fontFamily: 'var(--font-montserrat), sans-serif' }}
        className="text-[7.5px] font-semibold uppercase tracking-[0.42em] text-[#8a6534]"
      >
        Italy
      </span>
    </div>
  )
}

function DormeuilLogoMark() {
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 text-center">
      {/* Dormeuil heritage Parisian crest & lion shield */}
      <svg
        viewBox="0 0 64 36"
        className="h-7 w-12 text-[#1e1410]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M23 9C26 6 38 6 41 9L39 13H25L23 9Z" stroke="#a57c45" />
        <path d="M22 14H42V22C42 27.5 32 31.5 32 31.5C32 31.5 22 27.5 22 22V14Z" />
        {/* Heraldic chevron & crest detail */}
        <path d="M26 23L32 17.5L38 23" stroke="#a57c45" />
        <circle cx="32" cy="24.5" r="1.4" fill="#a57c45" stroke="none" />
        {/* Scroll supporters */}
        <path d="M18 17C14 19 15 26 20 28" strokeOpacity="0.6" />
        <path d="M46 17C50 19 49 26 44 28" strokeOpacity="0.6" />
      </svg>
      <span
        style={{ fontFamily: 'var(--font-cinzel), Georgia, serif' }}
        className="text-[17px] font-semibold uppercase tracking-[0.22em] text-[#1C120E] leading-none sm:text-[20px] sm:tracking-[0.26em]"
      >
        DORMEUIL
      </span>
      <span className="text-[7.5px] font-medium uppercase tracking-[0.36em] text-[#8a6534]">
        Paris · Est. 1842
      </span>
    </div>
  )
}

function HollandSherryLogoMark() {
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 text-center">
      {/* Holland & Sherry Savile Row British heraldic crest */}
      <svg
        viewBox="0 0 64 36"
        className="h-7 w-12 text-[#1f2937]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Royal Savile Row crest & crossed tailor shears */}
        <path d="M21 12H43V21.5C43 27 32 32 32 32C32 32 21 27 21 21.5V12Z" />
        <path d="M27 17L37 25M37 17L27 25" stroke="#a57c45" />
        <circle cx="26.5" cy="26" r="1.3" />
        <circle cx="37.5" cy="26" r="1.3" />
        {/* Crown & ribbon */}
        <path d="M26 9H38L36 6L32 8L28 6L26 9Z" stroke="#a57c45" />
        <path d="M16 32.5C22 34.5 42 34.5 48 32.5" strokeOpacity="0.45" />
      </svg>
      <span
        style={{ fontFamily: 'var(--font-cinzel), Georgia, serif' }}
        className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1C120E] leading-tight sm:text-[15.5px] sm:tracking-[0.16em]"
      >
        HOLLAND &amp; SHERRY
      </span>
      <span className="text-[7.5px] font-medium uppercase tracking-[0.34em] text-[#8a6534]">
        Savile Row · London · Est. 1836
      </span>
    </div>
  )
}

export function BrandHouseLogo({ id }: { id: BrandHouseId }): ReactNode {
  switch (id) {
    case 'zegna':
      return <ZegnaLogoMark />
    case 'loro-piana':
      return <LoroPianaLogoMark />
    case 'dormeuil':
      return <DormeuilLogoMark />
    case 'holland-sherry':
      return <HollandSherryLogoMark />
  }
}
