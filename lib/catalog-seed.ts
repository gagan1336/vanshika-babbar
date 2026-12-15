export type ProductAvailability =
  | 'In Stock'
  | 'Made to Order'
  | 'Pending Client Confirmation'

export interface CatalogProduct {
  id?: number
  slug: string
  name: string
  category:
    | 'Sports Jackets'
    | 'Single Breasted'
    | 'Double Breasted'
    | 'Shirts'
    | 'Tailored Trousers'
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
    category: 'Double Breasted',
    color: 'Charcoal',
    collectionName: 'Signature Commission',
    fabricComposition: '100% Super 160s Virgin Wool · High-Twist',
    isBlackLabel: false,
    availability: 'Made to Order',
    availableSizes: DEFAULT_SIZES,
    customizable: true,
    subtitle: 'Six-on-Two Double-Breasted · Hand-Padded Peak Lapels · Full Canvas',
    description:
      'Cut for men who lead rooms before speaking a word. Sculpted in Super 160s charcoal worsted wool with sweeping hand-padded peak lapels, a commanding 6×2 horn-button stance, and a contoured waist that holds its clean drape from boardroom to late-evening table — tailored strictly to your coat and trouser measurements.',
    fabricNote:
      'High-recovery Super 160s charcoal worsted twill milled for breathable, crease-resilient structure across Dubai & New Delhi.',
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
    category: 'Double Breasted',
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
    category: 'Sports Jackets',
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
    category: 'Sports Jackets',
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
    category: 'Sports Jackets',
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
    category: 'Sports Jackets',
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
    category: 'Tailored Trousers',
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
    category: 'Single Breasted',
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
    category: 'Single Breasted',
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
    category: 'Single Breasted',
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
    category: 'Single Breasted',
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
  {
    slug: 'architectural-ivory-poplin-shirt',
    name: 'The Architectural Ivory Two-Fold Poplin Shirt',
    category: 'Shirts',
    color: 'Ivory',
    collectionName: 'House Signature',
    fabricComposition: '100% Two-Fold Giza Cotton Poplin · 140/2',
    isBlackLabel: false,
    availability: 'Made to Order',
    availableSizes: ['38', '39', '40', '41', '42', '44'],
    customizable: true,
    subtitle: 'Open Spread Collar · Mother-of-Pearl Buttons · Single-Needle Stitched',
    description:
      'Cut with a softly fused spread collar that frames double-breasted and single-breasted lapels with clean open-collar drape. Milled in two-fold Giza poplin with 22-stitches-per-inch side seams and thick Australian mother-of-pearl buttons tailored to your neck, chest, and sleeve measurements.',
    fabricNote:
      'Crisp 140/2 two-ply long-staple cotton woven for breathable comfort and luminous matte structure across Dubai & New Delhi.',
    deliveryNote:
      'Cut and single-needle finished within 10–14 days with complimentary collar-roll refinement in Dubai or New Delhi.',
    returnNote:
      'Complimentary fit guarantee — collar ease, cuff circumference, and sleeve length refined until spotless.',
    priceDisplay: 'AED 890',
    priceAmount: 890,
    currency: 'AED',
    imageUrl: '/images/shirts/ivory-poplin-shirt.jpg',
    galleryImages: ['/images/shirts/ivory-poplin-shirt.jpg', '/images/process-fabric.png'],
    isSample: false,
    isFeatured: false,
    sortOrder: 11,
  },
  {
    slug: 'sepia-bengal-stripe-shirt',
    name: 'The Sepia Bengal-Stripe Sartorial Shirt',
    category: 'Shirts',
    color: 'Sand',
    collectionName: 'Executive Travel',
    fabricComposition: '100% Two-Fold Giza Cotton · Fine Stripe',
    isBlackLabel: false,
    availability: 'Made to Order',
    availableSizes: ['38', '39', '40', '41', '42', '44'],
    customizable: true,
    subtitle: 'Balanced Spread Collar · Split Back Yoke · Bevel Cuffs',
    description:
      'Warm sepia and espresso hairline stripes engineered to bridge linen safari jackets and worsted boardroom suits effortlessly. Hand-set split back yoke for unrestricted shoulder movement, finished with thick mother-of-pearl buttons.',
    fabricNote:
      'Fine-yarn striped cotton poplin balancing crisp collar roll against breathable summer weight.',
    deliveryNote:
      'Cut and single-needle finished within 10–14 days with complimentary collar-roll refinement in Dubai or New Delhi.',
    returnNote:
      'Complimentary fit guarantee — collar ease, cuff circumference, and sleeve length refined until spotless.',
    priceDisplay: 'AED 920',
    priceAmount: 920,
    currency: 'AED',
    imageUrl: '/images/shirts/sepia-stripe-shirt.jpg',
    galleryImages: ['/images/shirts/sepia-stripe-shirt.jpg', '/images/craft-handstitch.png'],
    isSample: false,
    isFeatured: false,
    sortOrder: 12,
  },
  {
    slug: 'riviera-sky-twill-shirt',
    name: 'The Riviera Sky Fine-Twill Shirt',
    category: 'Shirts',
    color: 'Navy',
    collectionName: 'Executive Travel',
    fabricComposition: '100% Sea-Island Blend Micro-Twill',
    isBlackLabel: false,
    availability: 'Made to Order',
    availableSizes: ['38', '39', '40', '41', '42', '44'],
    customizable: true,
    subtitle: 'Soft Roll Collar · Gusseted Side Hem · Boardroom Travel Weight',
    description:
      'Woven in a diagonal sky-blue micro-twill with tonal depth that flatters charcoal peak lapels and earth-toned sports jackets alike. Tailored for an immaculate open-collar frame from morning flights to private dinners.',
    fabricNote:
      'High-recovery micro-twill weave that resists travel creasing while remaining soft against skin in warm climates.',
    deliveryNote:
      'Cut and single-needle finished within 10–14 days with complimentary collar-roll refinement in Dubai or New Delhi.',
    returnNote:
      'Complimentary fit guarantee — collar ease, cuff circumference, and sleeve length refined until spotless.',
    priceDisplay: 'AED 950',
    priceAmount: 950,
    currency: 'AED',
    imageUrl: '/images/shirts/sky-twill-shirt.jpg',
    galleryImages: ['/images/shirts/sky-twill-shirt.jpg', '/images/craft-fitting.png'],
    isSample: false,
    isFeatured: false,
    sortOrder: 13,
  },
]
