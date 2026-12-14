export type ProductAvailability =
  | 'In Stock'
  | 'Made to Order'
  | 'Pending Client Confirmation'

export interface CatalogProduct {
  id?: number
  slug: string
  name: string
  category:
    | 'Bespoke Suits'
    | 'Business Styling'
    | 'Evening & Formalwear'
    | 'Tailored Separates'
  color: string
  collectionName: string
  fabricComposition: string
  isBlackLabel?: boolean
  availability: ProductAvailability
  availableSizes: string[]
  customizable: boolean
  subtitle: string
  description: string
  fabricNote: string
  deliveryNote: string
  returnNote: string
  priceDisplay: string
  priceAmount: number | null
  currency: 'AED' | 'INR' | 'USD'
  imageUrl: string
  galleryImages: string[]
  isSample: boolean
  isFeatured: boolean
  sortOrder: number
  updatedAt?: string
}

const DEFAULT_SIZES = ['38', '40', '42', '44', '46']
const PENDING_DELIVERY =
  'Delivery timeline confirmed upon order verification (pending official production schedule).'
const PENDING_RETURNS =
  'Alteration & return terms pending official client policy confirmation.'

/**
 * SAMPLE CATALOGUE PLACEHOLDERS
 * Clearly identified sample content until the client supplies real product names,
 * approved Italian mill specifications, photography, stock availability, and final pricing.
 */
export const SAMPLE_PRODUCTS: CatalogProduct[] = [
  {
    slug: 'charcoal-double-breasted-peak-suit',
    name: 'The Charcoal 6×2 Double-Breasted Architecture Suit',
    category: 'Bespoke Suits',
    color: 'Charcoal',
    collectionName: 'Signature Commission',
    fabricComposition: '100% Super 130s Virgin Wool · High-Twist',
    isBlackLabel: false,
    availability: 'Made to Order',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Six-on-Two Double-Breasted · Hand-Padded Peak Lapels · Full Canvas',
    description:
      'Cut for men who lead rooms before speaking a word. Sculpted in Super 130s charcoal worsted wool with sweeping hand-padded peak lapels, a commanding 6×2 horn-button stance, and a contoured waist that holds its clean drape from boardroom to late-evening table — tailored strictly to your coat and trouser measurements.',
    fabricNote:
      'High-recovery Super 130s charcoal worsted twill milled for breathable, crease-resilient structure across Dubai & New Delhi.',
    deliveryNote:
      'Pattern drafted within 48 hours · Tailored in 4–5 weeks with 2 private fittings (Dubai & New Delhi) or insured door-to-door courier.',
    returnNote:
      'Complimentary fit guarantee — included alteration refinements until shoulder line, sleeve pitch, and trouser break feel weightless.',
    priceDisplay: 'AED 7,850',
    priceAmount: 7850,
    currency: 'AED',
    imageUrl: '/images/suits/charcoal-db-close.jpg',
    galleryImages: [
      '/images/suits/charcoal-db-close.jpg',
      '/images/suits/charcoal-db-front.jpg',
      '/images/suits/charcoal-db-back.jpg',
    ],
    isSample: false,
    isFeatured: true,
    sortOrder: 0,
  },
  {
    slug: 'sample-double-breasted-espresso-suit',
    name: 'Sample Look 01 — The Heritage Double-Breasted',
    category: 'Bespoke Suits',
    color: 'Espresso',
    collectionName: 'Black Label',
    fabricComposition: '100% Super 150s Italian Worsted Wool',
    isBlackLabel: true,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Full-Canvas Six-on-Two Architecture · Black Label',
    description:
      'Sample placeholder: A structured six-on-two double-breasted suit silhouette with hand-padded peak lapels and balanced shoulder proportion, demonstrating Indian tailoring execution and Italian suiting drape.',
    fabricNote: '100% Super 150s Italian Worsted Wool — Black Label Archival Cloth',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Black Label · Private Pricing',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-4.jpg',
    galleryImages: ['/images/hd-4.jpg', '/images/craft-fitting.png', '/images/process-fabric.png'],
    isSample: true,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: 'sample-ivory-linen-bespoke-jacket',
    name: 'Sample Look 02 — The Ivory Summer Jacket',
    category: 'Business Styling',
    color: 'Ivory',
    collectionName: 'Executive Travel',
    fabricComposition: '55% Irish Linen · 45% Virgin Wool',
    isBlackLabel: false,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Breathable Single-Breasted Silhouette · Pending Client Release',
    description:
      'Sample placeholder: Softly constructed single-breasted tailored jacket proportioned for warm-climate business dressing and long-haul travel between Dubai and Delhi.',
    fabricNote: 'Italian Linen-Wool Blend Sample — Pending Mill Confirmation',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Price Pending Client Confirmation',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-1.jpg',
    galleryImages: ['/images/hd-1.jpg', '/images/process-fabric.png', '/images/hd-6.jpg'],
    isSample: true,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: 'sample-teal-silk-blend-blazer',
    name: 'Sample Look 03 — The Atelier Peak-Lapel Blazer',
    category: 'Evening & Formalwear',
    color: 'Teal',
    collectionName: 'Evening Salon',
    fabricComposition: '60% Mulberry Silk · 40% Irish Linen',
    isBlackLabel: false,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Hand-Finished Peak Lapel · Pending Client Release',
    description:
      'Sample placeholder: A clean peak-lapel jacket uniting soft Italian weave structure with hand-finished buttonholes and bespoke internal canvas balance.',
    fabricNote: 'Italian Silk-Linen Weave Sample — Pending Mill Confirmation',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Price Pending Client Confirmation',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-2.jpg',
    galleryImages: ['/images/hd-2.jpg', '/images/craft-handstitch.png'],
    isSample: true,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    slug: 'sample-rose-evening-jacket',
    name: 'Sample Look 04 — The Salon Evening Jacket',
    category: 'Evening & Formalwear',
    color: 'Rose',
    collectionName: 'Black Label',
    fabricComposition: '85% Worsted Wool · 15% Mulberry Silk',
    isBlackLabel: true,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: false,
    subtitle: 'Occasion Tailoring · Black Label',
    description:
      'Sample placeholder: Designed for private receptions and black-tie-adjacent evenings, shaped for poise with a contoured waist and restrained lapel roll.',
    fabricNote: '85% Worsted Wool · 15% Mulberry Silk — Black Label Salon Cloth',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Black Label · Private Pricing',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-3.jpg',
    galleryImages: ['/images/hd-3.jpg', '/images/craft-fitting.png'],
    isSample: true,
    isFeatured: true,
    sortOrder: 4,
  },
  {
    slug: 'sample-indigo-textured-business-jacket',
    name: 'Sample Look 05 — The Executive Patch-Pocket Jacket',
    category: 'Business Styling',
    color: 'Navy',
    collectionName: 'Executive Travel',
    fabricComposition: '100% Super 130s Italian Worsted Wool',
    isBlackLabel: false,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Boardroom to Flight · Pending Client Release',
    description:
      'Sample placeholder: Textured business tailoring intended to pair effortlessly across matching trousers or tonal ivory separates.',
    fabricNote: 'Italian Textured Worsted Sample — Pending Mill Confirmation',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Price Pending Client Confirmation',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-5.jpg',
    galleryImages: ['/images/hd-5.jpg', '/images/hd-6.jpg'],
    isSample: true,
    isFeatured: true,
    sortOrder: 5,
  },
  {
    slug: 'sample-cream-pleated-trouser',
    name: 'Sample Look 06 — The High-Rise Pleated Trouser',
    category: 'Tailored Separates',
    color: 'Ivory',
    collectionName: 'House Signature',
    fabricComposition: '70% Long-Staple Cotton · 30% Virgin Wool',
    isBlackLabel: false,
    availability: 'Pending Client Confirmation',
    availableSizes: ['30', '32', '34', '36', '38'],
    customizable: true,
    subtitle: 'Extended Tab Waistband · Pending Client Release',
    description:
      'Sample placeholder: Deep single pleats and side adjusters proportioned to anchor both bespoke suit jackets and informal knitwear.',
    fabricNote: 'Italian Cotton-Wool Twill Sample — Pending Mill Confirmation',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Price Pending Client Confirmation',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-6.jpg',
    galleryImages: ['/images/hd-6.jpg', '/images/craft-handstitch.png'],
    isSample: true,
    isFeatured: true,
    sortOrder: 6,
  },
  {
    slug: 'sample-espresso-three-piece-suit',
    name: 'Sample Look 07 — The Three-Piece Executive Suit',
    category: 'Bespoke Suits',
    color: 'Espresso',
    collectionName: 'Black Label',
    fabricComposition: '100% Super 150s Italian Worsted Wool',
    isBlackLabel: true,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'With Five-Button Waistcoat · Black Label',
    description:
      'Sample placeholder: Three-piece bespoke suit featuring a fitted waistcoat cut to frame collar geometry cleanly across formal meetings.',
    fabricNote: '100% Super 150s Italian Worsted Wool — Black Label Archival Cloth',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Black Label · Private Pricing',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-7.jpg',
    galleryImages: ['/images/hd-7.jpg', '/images/craft-pattern.png'],
    isSample: true,
    isFeatured: false,
    sortOrder: 7,
  },
  {
    slug: 'sample-sandstone-travel-suit',
    name: 'Sample Look 08 — The Sandstone Travel Suit',
    category: 'Business Styling',
    color: 'Sand',
    collectionName: 'Executive Travel',
    fabricComposition: '100% High-Twist Tropical Wool',
    isBlackLabel: false,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Crease-Resilient Weave · Pending Client Release',
    description:
      'Sample placeholder: Designed for founders moving across capitals, balancing lightweight ventilation with sharp shoulder line.',
    fabricNote: 'Italian High-Twist Travel Wool Sample — Pending Mill Confirmation',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Price Pending Client Confirmation',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-8.jpg',
    galleryImages: ['/images/hd-8.jpg', '/images/process-fabric.png'],
    isSample: true,
    isFeatured: false,
    sortOrder: 8,
  },
  {
    slug: 'sample-midnight-ceremonial-tuxedo',
    name: 'Sample Look 09 — The Ceremonial Dinner Suit',
    category: 'Evening & Formalwear',
    color: 'Black',
    collectionName: 'Black Label',
    fabricComposition: '100% Italian Barathea & Silk Satin',
    isBlackLabel: true,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Silk Grosgrain Facings · Black Label',
    description:
      'Sample placeholder: Clean-lined evening formalwear finished with hand-set silk facings for milestone receptions.',
    fabricNote: '100% Italian Barathea & Silk Satin — Black Label Ceremonial Cloth',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Black Label · Private Pricing',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-9.jpg',
    galleryImages: ['/images/hd-9.jpg', '/images/craft-fitting.png'],
    isSample: true,
    isFeatured: false,
    sortOrder: 9,
  },
  {
    slug: 'sample-capsule-wardrobe-commission',
    name: 'Sample Look 10 — The Curated Wardrobe Edit',
    category: 'Tailored Separates',
    color: 'Charcoal',
    collectionName: 'Executive Travel',
    fabricComposition: '100% Super 130s Italian Worsted Wool',
    isBlackLabel: false,
    availability: 'Pending Client Confirmation',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Multi-Piece System · Pending Client Release',
    description:
      'Sample placeholder: A multi-piece tailored foundation designed to combine suits, jackets, and trousers smoothly across your calendar.',
    fabricNote: 'Mixed Italian Seasonal Cloths Sample — Pending Mill Confirmation',
    deliveryNote: PENDING_DELIVERY,
    returnNote: PENDING_RETURNS,
    priceDisplay: 'Price Pending Client Confirmation',
    priceAmount: null,
    currency: 'AED',
    imageUrl: '/images/hd-10.jpg',
    galleryImages: ['/images/hd-10.jpg', '/images/hd-5.jpg'],
    isSample: true,
    isFeatured: false,
    sortOrder: 10,
  },
]
