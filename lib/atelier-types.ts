export type GarmentCode =
  | '2-piece'
  | '3-piece'
  | 'blazer'
  | 'shirt'
  | 'trousers'
  | 'waistcoat'
  | 'tuxedo'
  | 'womens-suit'

export type FabricMaterial =
  | 'Wool'
  | 'Wool-Silk'
  | 'Linen'
  | 'Cashmere Blend'
  | 'Flannel'
  | 'Velvet'

export type FabricSeason = 'Summer' | 'All-Season' | 'Winter'

export type FabricPattern =
  | 'Solid'
  | 'Pinstripe'
  | 'Chalk Stripe'
  | 'Herringbone'
  | 'Houndstooth'
  | 'Prince of Wales Check'
  | 'Windowpane'
  | 'Birdseye'
  | 'Sharkskin'

export type CurrencyCode = 'INR' | 'AED'

export interface AtelierGarment {
  code: GarmentCode
  name: string
  subtitle: string
  baseInr: number
  baseAed: number
  deliveryDays: string
  needsConfirmation?: boolean
  active: boolean
  sortOrder: number
}

export interface AtelierFabric {
  id: string
  name: string
  mill: string
  millOrigin: string
  material: FabricMaterial
  season: FabricSeason
  colorFamily: string
  pattern: FabricPattern
  gsm: number
  composition: string
  story: string
  priceInr: number
  priceAed: number
  swatchHex: string
  secondaryHex: string
  inStock: boolean
  active: boolean
  assetStatus: string
  sortOrder: number
}

export type OptionStepKey =
  | 'style'
  | 'jacketDetails'
  | 'trousers'
  | 'waistcoat'
  | 'lining'
  | 'buttons'
  | 'personalisation'
  | 'accessories'

export interface AtelierOption {
  id: string
  stepKey: OptionStepKey
  groupKey: string
  label: string
  description: string
  priceInr: number
  priceAed: number
  swatchHex?: string | null
  active: boolean
  sortOrder: number
}

export interface SuitDesignState {
  garment: GarmentCode
  fabricId: string
  style: {
    breasted: 'single' | 'double'
    buttons: '1-btn' | '2-btn' | '3-btn' | '4x2-db' | '6x2-db'
    lapelType: 'notch' | 'peak' | 'shawl'
    lapelWidth: 'narrow' | 'classic' | 'wide'
    fit: 'slim' | 'tailored' | 'classic'
  }
  jacketDetails: {
    vents: 'none' | 'single' | 'double'
    pockets: 'flap' | 'jetted' | 'patch' | 'ticket'
    shoulder: 'natural' | 'roped'
    sleeveButtons: 'classic' | 'functional' | 'working-4' | 'working-5' | 'kissing-4'
    breakLine: 'classic-drop' | 'soft-drape'
    hem: 'curved' | 'straight'
  }
  trousers: {
    pleats: 'flat-front' | 'single-pleat' | 'double-pleat'
    fit: 'slim' | 'tailored' | 'classic'
    waistband: 'extended-tab' | 'standard' | 'high-rise'
    cuffs: 'plain-hem' | 'turn-up-4cm'
    pockets: 'slant' | 'straight-seam'
    adjusters: 'side-adjusters' | 'belt-loops'
    contrastCloth?: 'match' | 'ivory' | 'sand' | 'espresso' | 'charcoal' | 'pinstripe' | 'navy'
  }
  waistcoat: {
    buttons: '5-btn' | '6-btn-db'
    neckline: 'v-neck' | 'u-neck' | 'lapelled'
    backMaterial: 'silk-lining' | 'self-fabric'
  }
  lining: {
    style:
      | 'full'
      | 'half'
      | 'no-lining'
      | 'silk-espresso'
      | 'paisley-gold'
      | 'plain-ivory'
      | 'bold-burgundy'
    contrastPiping: 'none' | 'gold-piping' | 'ivory-piping'
    elbowPatches: 'none' | 'suede-chocolate' | 'self-cloth'
    interiorPocketStitch: 'tonal' | 'champagne-gold'
  }
  buttons: {
    material: 'horn-dark' | 'corozo-brown' | 'mother-of-pearl' | 'brushed-brass'
    buttonholeThread: 'tonal' | 'gold-accent' | 'ivory-accent'
    cuffLinks?: 'none' | 'gold-bars' | 'onyx-oval' | 'pearl-cushion'
  }
  personalisation: {
    monogramText: string
    monogramFont: 'serif-italic' | 'roman-caps' | 'script'
    monogramPosition: 'inside-left-chest' | 'under-collar' | 'cuff-subtle'
    monogramThread: 'champagne-gold' | 'ivory' | 'espresso-tonal'
    interiorNote: string
  }
  completeTheLook: {
    shirt:
      | 'none'
      | 'white-poplin'
      | 'ivory-poplin'
      | 'sky-twill'
      | 'ice-herringbone'
      | 'cream-silk'
      | 'sand-oxford'
      | 'charcoal-poplin'
      | 'midnight-navy'
    shirtCollar?: 'spread' | 'cutaway' | 'mandarin' | 'button-down'
    shirtPocket?: 'none' | 'rounded' | 'flap'
    shirtCuff?: 'barrel' | 'french'
    tie: 'none' | 'espresso-grenadine' | 'navy-knit' | 'champagne-jacquard' | 'charcoal-silk' | 'oxblood-club' | 'black-bowtie'
    pocketSquare: 'none' | 'ivory-linen' | 'gold-bordered-silk' | 'oxblood-silk'
    shoes: 'none' | 'espresso-oxford' | 'chestnut-loafer'
    belt: 'none' | 'espresso-calf'
  }
  fitMethod: 'book-fitting' | 'enter-measurements' | 'share-photo'
  measurements: {
    unit: 'cm' | 'in'
    jacketLength: string
    chest: string
    shoulder: string
    waist: string
    hip: string
    sleeveLength: string
    trouserWaist: string
    trouserHip: string
    trouserOutseam: string
    trouserInseam: string
    trouserBottomRound: string
    seat?: string
    neck?: string
    garmentUploadNote: string
    photoReferenceNote: string
  }
}

export interface SignatureLook {
  slug: string
  title: string
  subtitle: string
  occasion: string
  stylingTip: string
  design: SuitDesignState
  active: boolean
  sortOrder: number
}

export interface PriceLineItem {
  label: string
  detail: string
  inr: number
  aed: number
}

export interface PriceBreakdown {
  baseInr: number
  baseAed: number
  fabricInr: number
  fabricAed: number
  optionsInr: number
  optionsAed: number
  accessoriesInr: number
  accessoriesAed: number
  totalInr: number
  totalAed: number
  deliveryEstimate: string
  lineItems: PriceLineItem[]
}

export interface SavedDesignRecord {
  id: number
  designCode: string
  title: string
  design: SuitDesignState
  priceInr: number
  priceAed: number
  snapshotSvg: string
  clientName: string | null
  clientEmail: string | null
  clientPhone: string | null
  createdAt: string
  updatedAt: string
}

export interface AtelierOrderRecord {
  id: number
  orderCode: string
  designCode: string | null
  leadCode?: string | null
  design: SuitDesignState
  snapshotSvg: string
  orderType: 'cart_order' | 'quote_request' | 'fitting_booking'
  fitMethod: string
  location: 'Dubai' | 'Delhi'
  clientName: string
  clientPhone: string
  clientEmail: string
  notes: string
  totalInr: number
  totalAed: number
  currency: CurrencyCode
  status: string
  verifiedPaymentStatus: string
  invoiceNumber?: string | null
  invoiceIssuedAt?: string | null
  updatedAt?: string
  createdAt: string
}
